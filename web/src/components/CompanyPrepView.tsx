import { motion } from "framer-motion";
import type { ProgressMap, Question, TopicMeta } from "../types";
import { COMPANY_NAMES, CompanyLogo } from "./CompanyLogo";
import { QuestionRow } from "./QuestionRow";

interface CompanyPrepViewProps {
  questions: Question[];
  progress: ProgressMap;
  selectedCompany: string;
  topicsMeta: Record<string, TopicMeta>;
  onSelectCompany: (company: string) => void;
  onToggleSolved: (id: string) => void;
  onToggleStarred: (id: string) => void;
  onNoteChange: (id: string, note: string) => void;
}

export function CompanyPrepView({
  questions,
  progress,
  selectedCompany,
  topicsMeta,
  onSelectCompany,
  onToggleSolved,
  onToggleStarred,
  onNoteChange,
}: CompanyPrepViewProps) {
  const counts = COMPANY_NAMES.map((name) => ({
    name,
    count: questions.filter((q) => q.companies?.includes(name)).length,
  }));

  const filtered = questions.filter((q) =>
    q.companies?.includes(selectedCompany)
  );
  const doneCount = filtered.filter((q) => Boolean(progress[q.id]?.solvedAt)).length;
  const pct =
    filtered.length > 0 ? Math.round((doneCount / filtered.length) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {/* Colorful Company Picker Grid */}
      <div className="surface-card rounded-3xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.09em] text-[var(--ink-3)]">
            Pick a Target Company
          </h2>
          <span className="text-[11.5px] text-[var(--ink-3)]">
            Topics 03–20 · LeetCode frequency data
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {counts.map(({ name, count }) => {
            const active = selectedCompany === name;
            return (
              <motion.button
                key={name}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectCompany(name)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[12px] font-medium transition ${
                  active
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)] shadow-xs"
                    : "border-[var(--line)] bg-[#f4f7f3] text-[var(--ink-2)] hover:border-[var(--line-strong)] hover:bg-[#fcfdfb]"
                }`}
              >
                <CompanyLogo name={name} />
                <span className="tabular-nums text-[11px] opacity-70">{count}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Company List */}
      <div className="surface-card overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[#f6faf5] px-5 py-4">
          <div className="flex items-center gap-3">
            <CompanyLogo name={selectedCompany} size="md" />
            <div>
              <h3 className="text-[15px] font-bold tracking-tight text-[var(--ink)]">
                {selectedCompany} Questions
              </h3>
              <p className="text-[12px] text-[var(--ink-3)] tabular-nums">
                {doneCount} of {filtered.length} solved ({pct}%)
              </p>
            </div>
          </div>

          <div className="h-2 w-32 overflow-hidden rounded-full bg-[var(--line)]">
            <motion.div
              className="h-full rounded-full bg-[var(--brand)]"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>

        <div className="bg-[#fcfdfb]">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-[13px] text-[var(--ink-3)]">
              No matched problems for {selectedCompany}.
            </div>
          ) : (
            filtered.map((q) => (
              <QuestionRow
                key={q.id}
                question={q}
                entry={progress[q.id]}
                accent={topicsMeta[String(q.topicNumber)]?.accent ?? "#3B5BDB"}
                onToggleSolved={onToggleSolved}
                onToggleStarred={onToggleStarred}
                onNoteChange={onNoteChange}
              />
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
