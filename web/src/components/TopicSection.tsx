import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Maximize2, Minimize2 } from "lucide-react";
import type { ProgressMap, Question, TopicMeta } from "../types";
import { QuestionRow } from "./QuestionRow";

export interface GroupedSubtopic {
  subtopicOrder: number;
  subtopic: string;
  note: string;
  questions: Question[];
  totalInSheet: number;
  doneInSheet: number;
}

export interface GroupedTopic {
  topicNumber: number;
  topic: string;
  meta: TopicMeta;
  subtopics: GroupedSubtopic[];
  totalInSheet: number;
  doneInSheet: number;
}

interface TopicSectionProps {
  group: GroupedTopic;
  progress: ProgressMap;
  expanded: boolean;
  isFocused: boolean;
  expandedSubs: Record<string, boolean>;
  highlightedQuestionId: string | null;
  onToggleTopic: (topicNumber: number) => void;
  onFocusTopic: (topicNumber: number) => void;
  onToggleSubtopic: (key: string) => void;
  onToggleSolved: (id: string) => void;
  onToggleStarred: (id: string) => void;
  onNoteChange: (id: string, note: string) => void;
}

export function TopicSection({
  group,
  progress,
  expanded,
  isFocused,
  expandedSubs,
  highlightedQuestionId,
  onToggleTopic,
  onFocusTopic,
  onToggleSubtopic,
  onToggleSolved,
  onToggleStarred,
  onNoteChange,
}: TopicSectionProps) {
  const { topicNumber, topic, meta, subtopics, totalInSheet, doneInSheet } =
    group;
  const pct =
    totalInSheet > 0 ? Math.round((doneInSheet / totalInSheet) * 100) : 0;

  return (
    <motion.article
      layout="position"
      id={`topic-${topicNumber}`}
      className="surface-card scroll-mt-24 overflow-hidden rounded-[22px]"
    >
      {/* Topic Header */}
      <div className="flex items-center gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => onToggleTopic(topicNumber)}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
        >
          <span
            className="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-xl text-[11.5px] font-bold text-white tabular-nums"
            style={{ backgroundColor: meta.accent }}
          >
            {String(topicNumber).padStart(2, "0")}
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              {topic}
            </h2>
            <p className="truncate text-[12px] text-[var(--ink-3)] tabular-nums">
              {subtopics.length} subtopic{subtopics.length === 1 ? "" : "s"} ·{" "}
              {doneInSheet === totalInSheet && totalInSheet > 0
                ? "All completed"
                : `${totalInSheet - doneInSheet} left`}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[var(--bg-subtle)] sm:block">
            <motion.div
              className="h-full rounded-full"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ backgroundColor: meta.accent }}
            />
          </div>
          <span className="min-w-[48px] text-right text-[12.5px] font-semibold text-[var(--ink)] tabular-nums">
            {doneInSheet}
            <span className="font-normal text-[var(--ink-3)]">/{totalInSheet}</span>
          </span>

          <button
            type="button"
            onClick={() => onFocusTopic(topicNumber)}
            title={isFocused ? "Exit focus mode" : "Focus on this topic only"}
            aria-label={isFocused ? "Exit focus mode" : `Focus on ${topic}`}
            className={`hidden h-7 w-7 items-center justify-center rounded-full border transition sm:inline-flex ${
              isFocused
                ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                : "border-[var(--line)] bg-white text-[var(--ink-3)] hover:text-[var(--ink)]"
            }`}
          >
            {isFocused ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            aria-label={expanded ? "Collapse topic" : "Expand topic"}
            onClick={() => onToggleTopic(topicNumber)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--ink-3)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <motion.span
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-4 w-4" />
            </motion.span>
          </button>
        </div>
      </div>

      {/* Topic-Wise Study Context + Subtopics */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--line)]"
          >
            {/* Calm topic overview strip */}
            {meta.intro && (
              <div className="border-b border-[var(--line)] bg-[#f6faf5] px-4 py-3.5 sm:px-6">
                <p className="max-w-3xl text-[12.5px] leading-relaxed text-[var(--ink-2)]">
                  {meta.intro}
                </p>
                {meta.patterns && meta.patterns.length > 0 && (
                  <p className="mt-2 text-[11.5px] text-[var(--ink-3)]">
                    <span className="font-semibold uppercase tracking-[0.06em] text-[var(--ink-2)]">
                      Key patterns:{" "}
                    </span>
                    {meta.patterns.join("  ·  ")}
                  </p>
                )}
              </div>
            )}

            <div className="divide-y divide-[var(--line)]">
              {subtopics.map((sub) => {
                const subKey = `${topicNumber}-${sub.subtopicOrder}`;
                const isSubOpen = expandedSubs[subKey] ?? true;

                return (
                  <div key={subKey}>
                    <button
                      type="button"
                      aria-expanded={isSubOpen}
                      onClick={() => onToggleSubtopic(subKey)}
                      className="flex w-full items-center gap-2.5 bg-[#edf3eb] px-4 py-2.5 text-left transition-colors hover:bg-[var(--bg-subtle)] sm:px-6"
                    >
                      <span
                        className="text-[11px] font-bold tabular-nums"
                        style={{ color: meta.accent }}
                      >
                        {topicNumber}.{sub.subtopicOrder}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                          {sub.subtopic}
                        </span>
                        {sub.note && (
                          <span className="ml-2 hidden text-[11.5px] text-[var(--ink-3)] lg:inline">
                            {sub.note}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-[var(--ink-3)] tabular-nums">
                        {sub.doneInSheet}/{sub.totalInSheet}
                      </span>
                      <motion.span
                        animate={{ rotate: isSubOpen ? 180 : 0 }}
                        transition={{ duration: 0.18 }}
                        className="text-[var(--ink-3)]"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isSubOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden bg-[#fcfdfb]"
                        >
                          {sub.questions.map((q) => (
                            <QuestionRow
                              key={q.id}
                              question={q}
                              entry={progress[q.id]}
                              accent={meta.accent}
                              highlighted={highlightedQuestionId === q.id}
                              onToggleSolved={onToggleSolved}
                              onToggleStarred={onToggleStarred}
                              onNoteChange={onNoteChange}
                            />
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
