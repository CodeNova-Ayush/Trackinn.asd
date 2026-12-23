import { useCallback, useEffect, useMemo, useState } from "react";
import type { ExportPayload, ProgressMap, Question } from "../types";

const STORAGE_KEY = "a2z_dsa_progress_v1";
const GOAL_KEY = "a2z_dsa_goal_v1";

function toLocalDayKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseMinutes(dur?: string | null): number {
  if (!dur) return 15; // sensible default estimate when missing
  const m = dur.match(/(\d+)/);
  return m ? Number(m[1]) : 15;
}

function loadInitialProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as ProgressMap;
    }
  } catch {
    // ignore corrupt storage
  }
  return {};
}

function loadInitialGoal(): number {
  try {
    const raw = Number(localStorage.getItem(GOAL_KEY));
    if ([1, 2, 3, 5].includes(raw)) return raw;
  } catch {
    // ignore
  }
  return 3; // balanced B.Tech daily pace
}

export function useProgress(questions: Question[]) {
  const [progress, setProgress] = useState<ProgressMap>(loadInitialProgress);
  const [dailyGoal, setDailyGoalState] = useState<number>(loadInitialGoal);
  const [toast, setToast] = useState<string | null>(null);
  const [celebrateTick, setCelebrateTick] = useState<number>(0);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const setDailyGoal = useCallback((goal: number) => {
    setDailyGoalState(goal);
    try {
      localStorage.setItem(GOAL_KEY, String(goal));
    } catch {
      // ignore
    }
  }, []);

  const toggleSolved = useCallback(
    (id: string) => {
      setProgress((prev) => {
        const curr = prev[id] ?? {};
        const nextEntry: { solvedAt?: string; starred?: boolean; note?: string } = {
          ...curr,
        };
        const markingSolved = !curr.solvedAt;
        if (markingSolved) {
          nextEntry.solvedAt = new Date().toISOString();
        } else {
          delete nextEntry.solvedAt;
        }
        const next = { ...prev };
        if (!nextEntry.solvedAt && !nextEntry.starred && !nextEntry.note) {
          delete next[id];
        } else {
          next[id] = nextEntry;
        }

        // Gentle celebratory trigger when hitting today's goal exactly!
        if (markingSolved) {
          const todayKey = toLocalDayKey(new Date());
          let todayCount = 0;
          for (const e of Object.values(next)) {
            if (e?.solvedAt && toLocalDayKey(e.solvedAt) === todayKey) {
              todayCount += 1;
            }
          }
          if (todayCount === dailyGoal) {
            setCelebrateTick((n) => n + 1);
            setToast(`Daily goal hit — ${todayCount}/${dailyGoal} solved today.`);
          }
        }
        return next;
      });
    },
    [dailyGoal]
  );

  const toggleStarred = useCallback((id: string) => {
    setProgress((prev) => {
      const curr = prev[id] ?? {};
      const nextEntry: { solvedAt?: string; starred?: boolean; note?: string } = {
        ...curr,
      };
      if (curr.starred) {
        delete nextEntry.starred;
      } else {
        nextEntry.starred = true;
      }
      const next = { ...prev };
      if (!nextEntry.solvedAt && !nextEntry.starred && !nextEntry.note) {
        delete next[id];
      } else {
        next[id] = nextEntry;
      }
      return next;
    });
  }, []);

  const setNote = useCallback((id: string, note: string) => {
    setProgress((prev) => {
      const curr = prev[id] ?? {};
      const nextEntry: { solvedAt?: string; starred?: boolean; note?: string } = {
        ...curr,
      };
      if (note.trim()) {
        nextEntry.note = note;
      } else {
        delete nextEntry.note;
      }
      const next = { ...prev };
      if (!nextEntry.solvedAt && !nextEntry.starred && !nextEntry.note) {
        delete next[id];
      } else {
        next[id] = nextEntry;
      }
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setProgress({});
    showToast("All progress cleared from this browser.");
  }, [showToast]);

  const exportJson = useCallback(() => {
    const payload: ExportPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      sheet: "strivers-a2z-dsa",
      progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `striver-a2z-progress-${toLocalDayKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Saved progress backup JSON.");
  }, [progress, showToast]);

  const importJson = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const incoming: ProgressMap | null =
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          parsed.progress &&
          typeof parsed.progress === "object"
            ? (parsed.progress as ProgressMap)
            : parsed && typeof parsed === "object" && !Array.isArray(parsed)
            ? (parsed as ProgressMap)
            : null;

        if (!incoming) {
          showToast("Invalid JSON file. Choose an exported backup.");
          return false;
        }

        const validIds = new Set(questions.map((q) => q.id));
        const cleaned: ProgressMap = {};
        let matched = 0;

        for (const [id, entry] of Object.entries(incoming)) {
          if (!validIds.has(id) || !entry || typeof entry !== "object") continue;
          const cleanEntry: { solvedAt?: string; starred?: boolean; note?: string } = {};
          if (typeof entry.solvedAt === "string" && entry.solvedAt.length > 0) {
            cleanEntry.solvedAt = entry.solvedAt;
          }
          if (entry.starred === true) cleanEntry.starred = true;
          if (typeof entry.note === "string" && entry.note.trim().length > 0) {
            cleanEntry.note = entry.note;
          }
          if (cleanEntry.solvedAt || cleanEntry.starred || cleanEntry.note) {
            cleaned[id] = cleanEntry;
            matched++;
          }
        }

        setProgress(cleaned);
        showToast(`Restored progress for ${matched} item${matched === 1 ? "" : "s"}.`);
        return true;
      } catch {
        showToast("Could not read JSON file.");
        return false;
      }
    },
    [questions, showToast]
  );

  const stats = useMemo(() => {
    let solvedTotal = 0;
    let starredTotal = 0;
    let notesTotal = 0;
    let solvedToday = 0;
    let remainingMins = 0;

    const todayKey = toLocalDayKey(new Date());
    const dayCounts: Record<string, number> = {};
    const diffStats = {
      Easy: { done: 0, total: 0 },
      Medium: { done: 0, total: 0 },
      Hard: { done: 0, total: 0 },
      Concept: { done: 0, total: 0 },
    };

    let lastSolvedAt = 0;
    let lastSolvedOrder = 0;

    for (const q of questions) {
      const entry = progress[q.id];
      const isSolved = Boolean(entry?.solvedAt);
      if (q.difficulty in diffStats) {
        const k = q.difficulty as keyof typeof diffStats;
        diffStats[k].total += 1;
        if (isSolved) diffStats[k].done += 1;
      }

      if (isSolved) {
        solvedTotal += 1;
        const dk = toLocalDayKey(entry!.solvedAt!);
        if (dk) dayCounts[dk] = (dayCounts[dk] ?? 0) + 1;
        if (dk === todayKey) solvedToday += 1;
        const ts = new Date(entry!.solvedAt!).getTime();
        if (!Number.isNaN(ts) && ts >= lastSolvedAt) {
          lastSolvedAt = ts;
          lastSolvedOrder = q.order;
        }
      } else {
        remainingMins += parseMinutes(q.duration);
      }

      if (entry?.starred) starredTotal += 1;
      if (entry?.note?.trim()) notesTotal += 1;
    }

    // Current streak ending today (or yesterday if not solved yet today)
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!dayCounts[toLocalDayKey(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dayCounts[toLocalDayKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Last 7 days activity bars
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const key = toLocalDayKey(d);
      return {
        key,
        label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
        count: dayCounts[key] ?? 0,
        isToday: i === 6,
      };
    });

    // Continue where I left off
    let continueItem: Question | null = null;
    if (questions.length > 0) {
      const after = questions.find(
        (q) => q.order > lastSolvedOrder && !progress[q.id]?.solvedAt
      );
      continueItem = after ?? questions.find((q) => !progress[q.id]?.solvedAt) ?? null;
    }

    const remainingHours = Math.max(0, Math.round(remainingMins / 60));

    return {
      solvedTotal,
      starredTotal,
      notesTotal,
      solvedToday,
      streak,
      diffStats,
      last7Days,
      continueItem,
      remainingHours,
    };
  }, [questions, progress]);

  return {
    progress,
    stats,
    dailyGoal,
    setDailyGoal,
    toast,
    celebrateTick,
    showToast,
    toggleSolved,
    toggleStarred,
    setNote,
    resetAll,
    exportJson,
    importJson,
  };
}
