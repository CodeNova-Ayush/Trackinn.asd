import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { TopicMeta } from "../types";

export interface TopicStripItem {
  topicNumber: number;
  topic: string;
  meta: TopicMeta;
  total: number;
  done: number;
}

interface TopicOverviewStripProps {
  topics: TopicStripItem[];
  focusedTopic: number | null;
  onSelectTopic: (topicNumber: number) => void;
  onClearFocus: () => void;
}

export function TopicOverviewStrip({
  topics,
  focusedTopic,
  onSelectTopic,
  onClearFocus,
}: TopicOverviewStripProps) {
  return (
    <section aria-label="Topic navigator" className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
          Topics Roadmap · Click to Focus
        </h2>
        {focusedTopic !== null && (
          <button
            type="button"
            onClick={onClearFocus}
            className="text-[12px] font-medium text-[var(--brand)] hover:underline"
          >
            Show all 20 topics
          </button>
        )}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {topics.map((t) => {
          const pct = t.total > 0 ? Math.round((t.done / t.total) * 100) : 0;
          const active = focusedTopic === t.topicNumber;
          const complete = t.total > 0 && t.done === t.total;

          return (
            <motion.button
              key={t.topicNumber}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() =>
                active ? onClearFocus() : onSelectTopic(t.topicNumber)
              }
              className={`group flex min-w-[136px] shrink-0 flex-col justify-between rounded-2xl border p-3 text-left transition ${
                active
                  ? "border-[var(--brand)] bg-[#fcfdfb] shadow-[0_6px_18px_-8px_rgba(47,125,91,0.28)]"
                  : "border-[var(--line)] bg-[#fcfdfb] hover:border-[var(--line-strong)]"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="inline-flex h-5 items-center justify-center rounded-md px-1.5 text-[10px] font-bold text-white tabular-nums"
                  style={{ backgroundColor: t.meta.accent }}
                >
                  {complete ? (
                    <Check className="h-3 w-3 stroke-[3]" />
                  ) : (
                    String(t.topicNumber).padStart(2, "0")
                  )}
                </span>
                <span className="text-[11px] font-medium text-[var(--ink-3)] tabular-nums">
                  {t.done}/{t.total}
                </span>
              </div>

              <div className="mt-2 truncate text-[12.5px] font-semibold tracking-tight text-[var(--ink)]">
                {t.meta.shortTitle}
              </div>

              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <motion.div
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: t.meta.accent }}
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
