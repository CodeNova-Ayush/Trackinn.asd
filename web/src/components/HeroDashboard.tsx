import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Clock,
  Flame,
  Sparkles,
  Target,
} from "lucide-react";
import type { Question } from "../types";
import { CompanyLogo } from "./CompanyLogo";

interface DayActivity {
  key: string;
  label: string;
  count: number;
  isToday: boolean;
}

interface HeroDashboardProps {
  totalQuestions: number;
  solvedTotal: number;
  solvedToday: number;
  streak: number;
  dailyGoal: number;
  remainingHours: number;
  diffStats: {
    Easy: { done: number; total: number };
    Medium: { done: number; total: number };
    Hard: { done: number; total: number };
    Concept: { done: number; total: number };
  };
  last7Days: DayActivity[];
  continueItem: Question | null;
  onSetDailyGoal: (goal: number) => void;
  onToggleSolved: (id: string) => void;
  onJumpToQuestion: (q: Question) => void;
}

const DIFF_BARS = [
  { key: "Easy" as const, label: "Easy", color: "#0E9F6E", track: "#ECFDF5" },
  { key: "Medium" as const, label: "Medium", color: "#D97706", track: "#FFFBEB" },
  { key: "Hard" as const, label: "Hard", color: "#E11D48", track: "#FFF1F2" },
  { key: "Concept" as const, label: "Concept", color: "#6366F1", track: "#EEF2FF" },
];

const GOALS = [1, 2, 3, 5];

function pickLinks(q: Question) {
  const out: { label: string; url: string }[] = [];
  if (q.links?.leetcode) out.push({ label: "LeetCode", url: q.links.leetcode });
  if (q.links?.gfg && out.length < 2) out.push({ label: "GFG", url: q.links.gfg });
  if (q.links?.tuf && out.length < 2) out.push({ label: "TUF", url: q.links.tuf });
  return out;
}

export function HeroDashboard({
  totalQuestions,
  solvedTotal,
  solvedToday,
  streak,
  dailyGoal,
  remainingHours,
  diffStats,
  last7Days,
  continueItem,
  onSetDailyGoal,
  onToggleSolved,
  onJumpToQuestion,
}: HeroDashboardProps) {
  const overallPct =
    totalQuestions > 0 ? Math.round((solvedTotal / totalQuestions) * 100) : 0;
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (circ * Math.min(overallPct, 100)) / 100;

  const maxDayCount = Math.max(dailyGoal, ...last7Days.map((d) => d.count), 1);
  const goalHit = solvedToday >= dailyGoal;

  return (
    <section aria-label="Placement prep dashboard" className="space-y-4">
      {/* Greeting row */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap items-end justify-between gap-3 pt-1"
      >
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--brand)]">
            B.Tech Placement Prep
          </p>
          <h1 className="mt-0.5 text-[24px] font-bold tracking-tight text-[var(--ink)] sm:text-[28px]">
            Striver’s A2Z DSA Sheet
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-800 tabular-nums">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            {streak} day streak
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3 py-1 font-medium text-[var(--ink-2)] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[var(--ink-3)]" />~{remainingHours}h left
          </span>
        </div>
      </motion.div>

      {/* Bento Grid */}
      <div className="grid gap-3.5 md:grid-cols-12">
        {/* Card 1: Overall Progress Ring */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card flex items-center gap-5 rounded-3xl p-5 md:col-span-4"
        >
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90">
              <circle
                cx="48"
                cy="48"
                r={r}
                fill="none"
                stroke="#E4F0E8"
                strokeWidth="9"
              />
              <motion.circle
                cx="48"
                cy="48"
                r={r}
                fill="none"
                stroke="url(#ringGrad)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              />
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2F7D5B" />
                  <stop offset="100%" stopColor="#58AF85" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[20px] font-bold tracking-tight text-[var(--ink)] tabular-nums">
                {overallPct}%
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
              Completed
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[28px] font-bold leading-none tracking-tight text-[var(--ink)]">
                {solvedTotal}
              </span>
              <span className="text-[14px] font-medium text-[var(--ink-3)]">
                / {totalQuestions}
              </span>
            </div>
            <p className="mt-2 text-[12px] text-[var(--ink-2)]">
              {solvedTotal === 0
                ? "Start small — 3 problems a day builds momentum."
                : `${totalQuestions - solvedTotal} left to finish the sheet.`}
            </p>
          </div>
        </motion.div>

        {/* Card 2: Daily Goal + 7-Day Activity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card flex flex-col justify-between rounded-3xl p-5 md:col-span-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
              <Target className="h-3.5 w-3.5 text-[var(--brand)]" />
              Today’s Goal
            </span>
            <div
              role="group"
              aria-label="Daily problem target"
              className="inline-flex rounded-lg bg-[var(--bg-subtle)] p-0.5"
            >
              {GOALS.map((g) => {
                const active = dailyGoal === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onSetDailyGoal(g)}
                    className={`relative rounded-md px-2 py-0.5 text-[11px] font-semibold transition tabular-nums ${
                      active ? "text-[var(--brand)]" : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="goalPill"
                        transition={{ type: "spring", stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{g}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[24px] font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {solvedToday}
              <span className="text-[15px] font-medium text-[var(--ink-3)]">
                {" "}
                / {dailyGoal}
              </span>
            </span>
            {goalHit && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                <Sparkles className="h-3 w-3" />
                Done
              </span>
            )}
          </div>

          {/* 7-day calm pastel activity bars */}
          <div className="mt-3 grid grid-cols-7 items-end gap-1.5" aria-label="Last 7 days activity">
            {last7Days.map((d) => {
              const hPct =
                d.count > 0 ? Math.max(22, Math.round((d.count / maxDayCount) * 100)) : 12;
              const hit = d.count >= dailyGoal;
              return (
                <div key={d.key} className="flex flex-col items-center gap-1">
                  <div className="flex h-10 w-full items-end rounded-md bg-[var(--bg-subtle)] p-0.5">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${hPct}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      title={`${d.count} solved`}
                      className="w-full rounded-[4px]"
                      style={{
                        backgroundColor:
                          d.count === 0
                            ? "transparent"
                            : hit
                            ? "#1F6F4E"
                            : "#4F9F7B",
                      }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-medium ${
                      d.isToday ? "font-bold text-[var(--brand)]" : "text-[var(--ink-3)]"
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Card 3: Difficulty Split */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card flex flex-col justify-between rounded-3xl p-5 md:col-span-4"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
            By Difficulty
          </div>
          <div className="mt-3 space-y-2.5">
            {DIFF_BARS.map(({ key, label, color, track }) => {
              const s = diffStats[key];
              const p = s.total > 0 ? (s.done / s.total) * 100 : 0;
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      {label}
                    </span>
                    <span className="text-[var(--ink-3)] tabular-nums">
                      <strong className="font-semibold text-[var(--ink)]">{s.done}</strong> / {s.total}
                    </span>
                  </div>
                  <div
                    className="h-1.5 overflow-hidden rounded-full"
                    style={{ backgroundColor: track }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${p}%` }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Up Next Focus Banner */}
      {continueItem && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between"
          style={{
            background:
              "linear-gradient(135deg, #FCFDFB 0%, #EDF5EF 100%)",
          }}
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 uppercase tracking-[0.07em] text-[var(--brand)]">
                {solvedTotal === 0 ? "Start Here" : "Up Next"}
              </span>
              <span className="text-[var(--ink-3)]">
                Topic {String(continueItem.topicNumber).padStart(2, "0")} · {continueItem.subtopic}
              </span>
              {continueItem.duration && (
                <span className="text-[var(--ink-3)] tabular-nums">· {continueItem.duration}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onJumpToQuestion(continueItem)}
              className="text-left text-[17px] font-bold tracking-tight text-[var(--ink)] transition hover:text-[var(--brand)]"
            >
              {continueItem.title}
            </button>
            {continueItem.companies && continueItem.companies.length > 0 && (
              <div className="flex items-center gap-2.5 pt-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                  Asked at
                </span>
                {continueItem.companies.slice(0, 4).map((c) => (
                  <CompanyLogo key={c} name={c} size="md" />
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {pickLinks(continueItem).map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-3 text-[12.5px] font-semibold text-[var(--ink)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                {l.label}
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-3)]" />
              </a>
            ))}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onToggleSolved(continueItem.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--brand)] px-3.5 text-[12.5px] font-semibold text-white shadow-sm transition hover:bg-[var(--brand-hover)]"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              Mark Done
            </motion.button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
