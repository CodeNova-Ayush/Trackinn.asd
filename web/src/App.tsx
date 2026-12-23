import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  Layers,
  RotateCcw,
  Shuffle,
  Star,
  X,
} from "lucide-react";
import topicsJson from "./data/topics.json";
import type { Difficulty, Question, TopicMeta } from "./types";
import { useProgress } from "./hooks/useProgress";
import { Header } from "./components/Header";
import { HeroDashboard } from "./components/HeroDashboard";
import { TopicOverviewStrip, type TopicStripItem } from "./components/TopicOverviewStrip";
import { TopicSection, type GroupedTopic } from "./components/TopicSection";
import { CompanyPrepView } from "./components/CompanyPrepView";
import { CompanyLogo } from "./components/CompanyLogo";
import { QuestionRow } from "./components/QuestionRow";

const TOPICS_META = topicsJson as Record<string, TopicMeta>;

type TabKey = "topics" | "companies" | "revision";
type DiffFilter = "All" | Difficulty;

export function App() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("topics");
  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState<DiffFilter>("All");
  const [selectedCompany, setSelectedCompany] = useState("Google");
  const [focusedTopic, setFocusedTopic] = useState<number | null>(null);
  const [expandedTopics, setExpandedTopics] = useState<Record<number, boolean>>(
    { 3: true }
  );
  const [expandedSubs, setExpandedSubs] = useState<Record<string, boolean>>({});
  const [highlightedQuestionId, setHighlightedQuestionId] = useState<string | null>(null);
  const [randomItem, setRandomItem] = useState<Question | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetch("./questions.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Question[]) => {
        if (active) {
          setQuestions(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(`Failed to load questions.json (${String(err)})`);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const {
    progress,
    stats,
    dailyGoal,
    setDailyGoal,
    toast,
    celebrateTick,
    toggleSolved,
    toggleStarred,
    setNote,
    resetAll,
    exportJson,
    importJson,
    showToast,
  } = useProgress(questions);

  // Keyboard shortcuts: "/" focuses search, "Escape" clears/closes modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "/" && !inField) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        if (randomItem) setRandomItem(null);
        else if (inField && target === searchInputRef.current) {
          setSearch("");
          searchInputRef.current?.blur();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [randomItem]);

  // Overall totals per topic & subtopic
  const sheetTotals = useMemo(() => {
    const tMap = new Map<number, { total: number; done: number }>();
    const sMap = new Map<string, { total: number; done: number }>();
    for (const q of questions) {
      const done = progress[q.id]?.solvedAt ? 1 : 0;
      const tv = tMap.get(q.topicNumber) ?? { total: 0, done: 0 };
      tv.total += 1;
      tv.done += done;
      tMap.set(q.topicNumber, tv);

      const sk = `${q.topicNumber}-${q.subtopicOrder}`;
      const sv = sMap.get(sk) ?? { total: 0, done: 0 };
      sv.total += 1;
      sv.done += done;
      sMap.set(sk, sv);
    }
    return { tMap, sMap };
  }, [questions, progress]);

  const topicStripItems = useMemo<TopicStripItem[]>(() => {
    const map = new Map<number, TopicStripItem>();
    for (const q of questions) {
      if (!map.has(q.topicNumber)) {
        map.set(q.topicNumber, {
          topicNumber: q.topicNumber,
          topic: q.topic,
          meta: TOPICS_META[String(q.topicNumber)] ?? {
            topicNumber: q.topicNumber,
            shortTitle: q.topic,
            accent: "#0066CC",
            intro: "",
            prerequisites: [],
            patterns: [],
            subtopicNotes: {},
          },
          total: 0,
          done: 0,
        });
      }
      const item = map.get(q.topicNumber)!;
      item.total += 1;
      if (progress[q.id]?.solvedAt) item.done += 1;
    }
    return Array.from(map.values()).sort((a, b) => a.topicNumber - b.topicNumber);
  }, [questions, progress]);

  const hasFilter = search.trim().length > 0 || diffFilter !== "All";

  const groupedTopics = useMemo<GroupedTopic[]>(() => {
    const needle = search.trim().toLowerCase();
    const filtered = questions.filter((q) => {
      if (focusedTopic !== null && !needle && q.topicNumber !== focusedTopic) {
        return false;
      }
      if (diffFilter !== "All" && q.difficulty !== diffFilter) return false;
      if (needle) {
        const hay = [
          q.title,
          q.topic,
          q.subtopic,
          ...(q.patterns ?? []),
          ...(q.tags ?? []),
          ...(q.companies ?? []),
          progress[q.id]?.note ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    const tMap = new Map<number, GroupedTopic>();
    for (const q of filtered) {
      if (!tMap.has(q.topicNumber)) {
        const tTot = sheetTotals.tMap.get(q.topicNumber) ?? { total: 0, done: 0 };
        tMap.set(q.topicNumber, {
          topicNumber: q.topicNumber,
          topic: q.topic,
          meta: TOPICS_META[String(q.topicNumber)] ?? {
            topicNumber: q.topicNumber,
            shortTitle: q.topic,
            accent: "#3B5BDB",
            intro: "",
            prerequisites: [],
            patterns: [],
            subtopicNotes: {},
          },
          subtopics: [],
          totalInSheet: tTot.total,
          doneInSheet: tTot.done,
        });
      }
      const gt = tMap.get(q.topicNumber)!;
      let gs = gt.subtopics.find((s) => s.subtopicOrder === q.subtopicOrder);
      if (!gs) {
        const sTot = sheetTotals.sMap.get(`${q.topicNumber}-${q.subtopicOrder}`) ?? {
          total: 0,
          done: 0,
        };
        gs = {
          subtopicOrder: q.subtopicOrder,
          subtopic: q.subtopic,
          note: gt.meta.subtopicNotes[q.subtopic] ?? "",
          questions: [],
          totalInSheet: sTot.total,
          doneInSheet: sTot.done,
        };
        gt.subtopics.push(gs);
      }
      gs.questions.push(q);
    }

    return Array.from(tMap.values()).sort((a, b) => a.topicNumber - b.topicNumber);
  }, [questions, progress, search, diffFilter, focusedTopic, sheetTotals]);

  // Spaced Revision due items (starred 1+ day ago, or any solved item 7+ days ago)
  const spacedDue = useMemo(() => {
    const now = Date.now();
    const DAY = 86_400_000;
    return questions
      .filter((q) => {
        const s = progress[q.id]?.solvedAt;
        if (!s) return false;
        const ageDays = (now - new Date(s).getTime()) / DAY;
        return ageDays >= 1 && (progress[q.id]?.starred || ageDays >= 7);
      })
      .sort(
        (a, b) =>
          new Date(progress[a.id]!.solvedAt!).getTime() -
          new Date(progress[b.id]!.solvedAt!).getTime()
      );
  }, [questions, progress]);

  const revisionItems = useMemo(
    () =>
      questions.filter(
        (q) => progress[q.id]?.starred || Boolean(progress[q.id]?.note?.trim())
      ),
    [questions, progress]
  );

  const handleRandomPick = () => {
    const pool = questions.filter(
      (q) =>
        !progress[q.id]?.solvedAt &&
        q.kind === "practice" &&
        (diffFilter === "All" || q.difficulty === diffFilter)
    );
    if (pool.length === 0) return;
    setRandomItem(pool[Math.floor(Math.random() * pool.length)]);
  };

  const handleJumpToQuestion = (q: Question) => {
    setActiveTab("topics");
    setSearch("");
    setDiffFilter("All");
    setExpandedTopics((prev) => ({ ...prev, [q.topicNumber]: true }));
    setExpandedSubs((prev) => ({
      ...prev,
      [`${q.topicNumber}-${q.subtopicOrder}`]: true,
    }));
    setHighlightedQuestionId(q.id);
    window.setTimeout(() => {
      document
        .getElementById(`q-${q.id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    window.setTimeout(() => {
      setHighlightedQuestionId((c) => (c === q.id ? null : c));
    }, 2600);
  };

  const handleExpandAll = () => {
    const next: Record<number, boolean> = {};
    for (let i = 1; i <= 20; i++) next[i] = true;
    setExpandedTopics(next);
    setExpandedSubs({});
  };

  const tabs: { id: TabKey; label: string; icon: typeof Layers; badge?: number }[] = [
    { id: "topics", label: "All Topics", icon: Layers },
    { id: "companies", label: "Company Prep", icon: Building2 },
    { id: "revision", label: "Revision", icon: Star, badge: stats.starredTotal },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen">
        <Header
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            if (val.trim() && activeTab !== "topics") setActiveTab("topics");
          }}
          searchInputRef={searchInputRef}
          onExport={exportJson}
          onImport={importJson}
          onReset={resetAll}
          onRandomPick={handleRandomPick}
          onTimerComplete={showToast}
          solvedTotal={stats.solvedTotal}
          totalCount={questions.length}
        />

        <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          {loading ? (
            <div className="surface-card rounded-3xl p-14 text-center text-[13.5px] text-[var(--ink-3)]">
              Loading Striver’s A2Z DSA Sheet…
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-[13px] text-rose-800">
              {error}
            </div>
          ) : (
            <>
              <HeroDashboard
                totalQuestions={questions.length}
                solvedTotal={stats.solvedTotal}
                solvedToday={stats.solvedToday}
                streak={stats.streak}
                dailyGoal={dailyGoal}
                remainingHours={stats.remainingHours}
                diffStats={stats.diffStats}
                last7Days={stats.last7Days}
                continueItem={stats.continueItem}
                onSetDailyGoal={setDailyGoal}
                onToggleSolved={toggleSolved}
                onJumpToQuestion={handleJumpToQuestion}
              />

              {/* Animated Navigation Tabs + Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Views"
                  className="inline-flex rounded-2xl border border-[var(--line)] bg-white p-1 shadow-[0_1px_2px_rgba(23,25,31,0.03)]"
                >
                  {tabs.map(({ id, label, icon: Icon, badge }) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                          active
                            ? "text-[var(--brand)]"
                            : "text-[var(--ink-2)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="activeTabPill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[var(--brand-soft)]"
                          />
                        )}
                        <Icon className="relative z-10 h-3.5 w-3.5" />
                        <span className="relative z-10">{label}</span>
                        {typeof badge === "number" && badge > 0 && (
                          <span className="relative z-10 rounded-full bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 tabular-nums">
                            {badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {activeTab === "topics" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Difficulty filter"
                      className="inline-flex rounded-xl border border-[var(--line)] bg-white p-0.5"
                    >
                      {(["All", "Easy", "Medium", "Hard", "Concept"] as DiffFilter[]).map(
                        (d) => {
                          const active = diffFilter === d;
                          return (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setDiffFilter(d)}
                              className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition ${
                                active
                                  ? "bg-[var(--ink)] text-white"
                                  : "text-[var(--ink-2)] hover:text-[var(--ink)]"
                              }`}
                            >
                              {d}
                            </button>
                          );
                        }
                      )}
                    </div>

                    {hasFilter && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setDiffFilter("All");
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Clear
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleExpandAll}
                      title="Expand all topics"
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-2.5 text-[11.5px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
                    >
                      <ChevronsUpDown className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Expand</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedTopics({})}
                      title="Collapse all topics"
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-2.5 text-[11.5px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
                    >
                      <ChevronsDownUp className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Collapse</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Active View Content */}
              <AnimatePresence mode="wait">
                {activeTab === "topics" && (
                  <motion.div
                    key="view-topics"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <TopicOverviewStrip
                      topics={topicStripItems}
                      focusedTopic={focusedTopic}
                      onSelectTopic={(tn) => {
                        setFocusedTopic(tn);
                        setExpandedTopics((p) => ({ ...p, [tn]: true }));
                      }}
                      onClearFocus={() => setFocusedTopic(null)}
                    />

                    {groupedTopics.length === 0 ? (
                      <div className="surface-card rounded-3xl p-12 text-center">
                        <p className="text-[14.5px] font-semibold text-[var(--ink)]">
                          No matching questions
                        </p>
                        <p className="mt-1 text-[12.5px] text-[var(--ink-3)]">
                          Try another keyword, company name, or clear your filters.
                        </p>
                      </div>
                    ) : (
                      groupedTopics.map((group) => (
                        <TopicSection
                          key={group.topicNumber}
                          group={group}
                          progress={progress}
                          expanded={
                            hasFilter ||
                            focusedTopic === group.topicNumber ||
                            Boolean(expandedTopics[group.topicNumber])
                          }
                          isFocused={focusedTopic === group.topicNumber}
                          expandedSubs={expandedSubs}
                          highlightedQuestionId={highlightedQuestionId}
                          onToggleTopic={(tn) =>
                            setExpandedTopics((p) => ({ ...p, [tn]: !p[tn] }))
                          }
                          onFocusTopic={(tn) => {
                            setFocusedTopic((curr) => (curr === tn ? null : tn));
                            setExpandedTopics((p) => ({ ...p, [tn]: true }));
                          }}
                          onToggleSubtopic={(k) =>
                            setExpandedSubs((p) => ({ ...p, [k]: !(p[k] ?? true) }))
                          }
                          onToggleSolved={toggleSolved}
                          onToggleStarred={toggleStarred}
                          onNoteChange={setNote}
                        />
                      ))
                    )}
                  </motion.div>
                )}

                {activeTab === "companies" && (
                  <CompanyPrepView
                    key="view-companies"
                    questions={questions}
                    progress={progress}
                    selectedCompany={selectedCompany}
                    topicsMeta={TOPICS_META}
                    onSelectCompany={setSelectedCompany}
                    onToggleSolved={toggleSolved}
                    onToggleStarred={toggleStarred}
                    onNoteChange={setNote}
                  />
                )}

                {activeTab === "revision" && (
                  <motion.div
                    key="view-revision"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {spacedDue.length > 0 && (
                      <div className="surface-card overflow-hidden rounded-[22px]">
                        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[#e6f3eb] px-5 py-3.5">
                          <div>
                            <h3 className="text-[14px] font-semibold tracking-tight text-[var(--ink)]">
                              Due for Spaced Revision
                            </h3>
                            <p className="text-[11.5px] text-[var(--ink-2)]">
                              Starred items solved 1+ day ago or any item solved 7+ days ago.
                            </p>
                          </div>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand)] tabular-nums">
                            {spacedDue.length} due
                          </span>
                        </div>
                        <div className="bg-white">
                          {spacedDue.map((q) => (
                            <QuestionRow
                              key={`due-${q.id}`}
                              question={q}
                              entry={progress[q.id]}
                              accent={TOPICS_META[String(q.topicNumber)]?.accent ?? "#0066CC"}
                              onToggleSolved={toggleSolved}
                              onToggleStarred={toggleStarred}
                              onNoteChange={setNote}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="surface-card overflow-hidden rounded-[22px]">
                      <div className="flex items-center justify-between border-b border-[var(--line)] bg-[#f6faf5] px-5 py-4">
                        <div>
                          <h3 className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                            Saved Revision List
                          </h3>
                          <p className="text-[12px] text-[var(--ink-3)]">
                            Every question you starred or added a note to.
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-800 tabular-nums">
                          {revisionItems.length} saved
                        </span>
                      </div>
                      {revisionItems.length === 0 ? (
                        <div className="p-12 text-center text-[13px] text-[var(--ink-3)]">
                          Star tricky problems or jot down quick notes while practicing — they’ll collect here for exam &amp; interview revision.
                        </div>
                      ) : (
                        <div className="bg-white">
                          {revisionItems.map((q) => (
                            <QuestionRow
                              key={q.id}
                              question={q}
                              entry={progress[q.id]}
                              accent={TOPICS_META[String(q.topicNumber)]?.accent ?? "#0066CC"}
                              onToggleSolved={toggleSolved}
                              onToggleStarred={toggleStarred}
                              onNoteChange={setNote}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </main>

        <footer className="mt-12 border-t border-[var(--line)] bg-white/70">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-[12px] text-[var(--ink-3)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              Curriculum credit:{" "}
              <a
                href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--ink-2)] underline decoration-[var(--line-strong)] underline-offset-2 hover:text-[var(--brand)]"
              >
                Striver’s A2Z DSA Sheet on takeUforward
              </a>
              . Built for B.Tech placement prep.
            </p>
            <p>Progress is stored locally in your browser · No login needed.</p>
          </div>
        </footer>

        {/* Subtle Daily-Goal Celebration Pulse */}
        <AnimatePresence>
          {celebrateTick > 0 && (
            <motion.div
              key={celebrateTick}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.4, ease: "easeOut" }}
              className="pointer-events-none fixed inset-0 z-40"
              style={{
                background:
                  "radial-gradient(circle at 50% 20%, rgba(47,125,91,0.14), transparent 55%)",
              }}
            />
          )}
        </AnimatePresence>

        {/* Random Unsolved Picker Modal */}
        <AnimatePresence>
          {randomItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRandomItem(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191f]/25 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Random unsolved problem"
                className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[var(--shadow-float)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand)]">
                    <Shuffle className="h-3 w-3" />
                    Today’s Challenge
                  </span>
                  <button
                    type="button"
                    onClick={() => setRandomItem(null)}
                    aria-label="Close"
                    className="rounded-lg p-1 text-[var(--ink-3)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-4 text-[12px] font-medium text-[var(--ink-3)]">
                  Topic {String(randomItem.topicNumber).padStart(2, "0")} ·{" "}
                  {randomItem.subtopic}
                </p>
                <h3 className="mt-1 text-[20px] font-bold leading-snug tracking-tight text-[var(--ink)]">
                  {randomItem.title}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-2)]">
                  <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-semibold">
                    {randomItem.difficulty}
                  </span>
                  {randomItem.duration && <span>{randomItem.duration}</span>}
                </div>

                {randomItem.companies && randomItem.companies.length > 0 && (
                  <div className="mt-3.5 flex items-center gap-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[var(--ink-3)]">
                      Asked at
                    </span>
                    {randomItem.companies.slice(0, 4).map((c) => (
                      <CompanyLogo key={c} name={c} />
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleRandomPick}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--line)] px-3 text-[12.5px] font-medium text-[var(--ink-2)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Spin again
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        toggleSolved(randomItem.id);
                        setRandomItem(null);
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-[12.5px] font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Done
                    </button>
                    {randomItem.practiceLink && (
                      <a
                        href={randomItem.practiceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-[var(--brand)] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[var(--brand-hover)]"
                      >
                        Solve
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-5 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-[var(--ink)] px-4 py-2 text-center text-[12.5px] font-medium text-white shadow-[var(--shadow-float)]"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
