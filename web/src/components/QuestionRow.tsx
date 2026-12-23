import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Star, StickyNote } from "lucide-react";
import type { Question, QuestionProgress } from "../types";
import { CompanyLogo } from "./CompanyLogo";

interface QuestionRowProps {
  question: Question;
  entry?: QuestionProgress;
  accent: string;
  highlighted?: boolean;
  onToggleSolved: (id: string) => void;
  onToggleStarred: (id: string) => void;
  onNoteChange: (id: string, note: string) => void;
}

function diffStyle(diff: string) {
  switch (diff) {
    case "Easy":
      return { dot: "#0E9F6E", text: "#047857" };
    case "Medium":
      return { dot: "#D97706", text: "#B45309" };
    case "Hard":
      return { dot: "#E11D48", text: "#BE123C" };
    default:
      return { dot: "#6366F1", text: "#4F46E5" };
  }
}

function pickPriorityLinks(q: Question) {
  const out: { label: string; url: string }[] = [];
  if (q.links?.leetcode) out.push({ label: "LeetCode", url: q.links.leetcode });
  if (q.links?.gfg && out.length < 2)
    out.push({ label: "GeeksforGeeks", url: q.links.gfg });
  if (q.links?.tuf && out.length < 2)
    out.push({ label: "takeUforward", url: q.links.tuf });
  return out;
}

export function QuestionRow({
  question,
  entry,
  accent,
  highlighted,
  onToggleSolved,
  onToggleStarred,
  onNoteChange,
}: QuestionRowProps) {
  const solved = Boolean(entry?.solvedAt);
  const starred = Boolean(entry?.starred);
  const note = entry?.note ?? "";
  const [noteOpen, setNoteOpen] = useState(false);

  const links = pickPriorityLinks(question);
  const ds = diffStyle(question.difficulty);
  const companies =
    question.topicNumber >= 3 ? (question.companies ?? []).slice(0, 4) : [];

  return (
    <div
      id={`q-${question.id}`}
      className={`border-b border-[var(--line)] last:border-b-0 transition-colors ${
        highlighted ? "bg-[#e6f3eb]" : "hover:bg-[#f4f7f3]"
      }`}
    >
      <div className="flex items-start gap-3 px-4 py-3 sm:items-center sm:px-5">
        {/* Animated spring checkbox */}
        <motion.button
          type="button"
          role="checkbox"
          aria-checked={solved}
          aria-label={`Mark "${question.title}" as ${solved ? "unsolved" : "solved"}`}
          whileTap={{ scale: 0.82 }}
          onClick={() => onToggleSolved(question.id)}
          className="relative mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border transition sm:mt-0"
          style={{
            backgroundColor: solved ? accent : "#FFFFFF",
            borderColor: solved ? accent : "var(--line-strong)",
          }}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <motion.path
              d="M3.5 8.5l3 3 6-6.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{
                pathLength: solved ? 1 : 0,
                opacity: solved ? 1 : 0,
              }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        </motion.button>

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="text-[11px] font-medium text-[var(--ink-3)] tabular-nums">
              {String(question.order).padStart(3, "0")}
            </span>
            <a
              href={links[0]?.url ?? question.practiceLink ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-[14.5px] font-semibold tracking-tight transition ${
                solved
                  ? "text-[var(--ink-3)] line-through decoration-[var(--line-strong)]"
                  : "text-[var(--ink)] hover:text-[var(--brand)]"
              }`}
            >
              {question.title}
            </a>
            <span
              className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.06em]"
              style={{ color: ds.text }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: ds.dot }}
              />
              {question.difficulty}
            </span>
            {question.duration && (
              <span className="text-[11px] text-[var(--ink-3)] tabular-nums">
                {question.duration}
              </span>
            )}
          </div>

          {/* Links + Verified Company Logos */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px]">
            <div className="flex items-center gap-2.5">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-[var(--brand)] underline decoration-[var(--brand-line)] underline-offset-2 transition hover:decoration-[var(--brand)]"
                >
                  {l.label}
                  <ArrowUpRight className="h-3 w-3 opacity-70" />
                </a>
              ))}
            </div>

            {companies.length > 0 && (
              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[var(--ink-3)]">
                  Asked at
                </span>
                {companies.map((c) => (
                  <CompanyLogo key={c} name={c} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Actions: Star + Note */}
        <div className="flex shrink-0 items-center gap-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.84 }}
            aria-pressed={starred}
            aria-label={`${starred ? "Remove" : "Add"} revision star for "${question.title}"`}
            onClick={() => onToggleStarred(question.id)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${
              starred
                ? "bg-amber-50 text-amber-500"
                : "text-[var(--ink-3)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-2)]"
            }`}
          >
            <Star className="h-4 w-4" fill={starred ? "currentColor" : "none"} />
          </motion.button>

          <button
            type="button"
            aria-expanded={noteOpen}
            aria-label={`${noteOpen ? "Close" : "Open"} notes for "${question.title}"`}
            onClick={() => setNoteOpen((v) => !v)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition ${
              note.trim() || noteOpen
                ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                : "text-[var(--ink-3)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-2)]"
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Smooth animated inline notes */}
      <AnimatePresence initial={false}>
        {noteOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-[var(--line)] bg-[#f4f7f3] px-4 py-3 sm:px-14">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--ink-2)]">
                <label htmlFor={`note-${question.id}`}>Revision Note</label>
                <span className="text-[10.5px] text-[var(--ink-3)]">
                  Auto-saved locally
                </span>
              </div>
              <textarea
                id={`note-${question.id}`}
                rows={2}
                value={note}
                onChange={(e) => onNoteChange(question.id, e.target.value)}
                placeholder="Write your approach, key trick, or time complexity..."
                className="w-full resize-y rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-[12.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[var(--brand)] focus:outline-none"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
