import { useRef, useState } from "react";
import {
  Download,
  FileDown,
  RotateCcw,
  Search,
  Shuffle,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FocusTimer } from "./FocusTimer";

interface HeaderProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onRandomPick: () => void;
  onTimerComplete: (msg: string) => void;
  solvedTotal: number;
  totalCount: number;
}

export function Header({
  search,
  onSearchChange,
  searchInputRef,
  onExport,
  onImport,
  onReset,
  onRandomPick,
  onTimerComplete,
  solvedTotal,
  totalCount,
}: HeaderProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      e.target.value = "";
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)]/85 bg-[#f4f7f3]/85 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 px-4 py-2.5 sm:flex-nowrap sm:gap-3 sm:px-6">
        {/* Brand */}
        <a href="#top" className="flex shrink-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[10.5px] font-bold tracking-tight text-white shadow-xs"
            style={{
              background: "linear-gradient(135deg, #2F7D5B 0%, #52A27D 100%)",
            }}
            aria-hidden="true"
          >
            A2Z
          </span>
          <div className="hidden leading-tight sm:block">
            <div className="text-[13.5px] font-semibold tracking-tight text-[var(--ink)]">
              Striver’s A2Z
            </div>
            <div className="text-[11px] text-[var(--ink-3)] tabular-nums">
              {solvedTotal} / {totalCount} solved
            </div>
          </div>
        </a>

        {/* Search — full width on Row 2 for phones, centered inline on desktop */}
        <div className="relative order-last w-full sm:order-none sm:mx-auto sm:w-auto sm:max-w-md sm:flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-3)]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search questions, patterns, companies..."
            aria-label="Search questions, topics, patterns, and companies"
            className="h-9 w-full rounded-full border border-[var(--line)] bg-white pl-9 pr-11 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-3)] transition focus:border-[var(--brand)] focus:outline-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--ink-3)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--line)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ink-3)] sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>

        {/* Actions */}
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0 sm:gap-1.5">
          <FocusTimer onComplete={onTimerComplete} />

          <button
            type="button"
            onClick={onRandomPick}
            title="Pick a random unsolved problem"
            aria-label="Pick a random unsolved problem"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-2.5 text-[12px] font-medium text-[var(--ink-2)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)] sm:px-3"
          >
            <Shuffle className="h-3.5 w-3.5 text-[var(--brand)]" />
            <span className="hidden lg:inline">Pick one</span>
          </button>

          <a
            href="./Strivers-A2Z-DSA-Workbook.pdf"
            download="Strivers-A2Z-DSA-Workbook.pdf"
            title="Download 47-page editorial PDF"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--brand)] px-3 text-[12px] font-semibold text-white transition hover:bg-[var(--brand-hover)]"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span className="hidden md:inline">PDF</span>
          </a>

          <button
            type="button"
            onClick={onExport}
            title="Export progress JSON"
            aria-label="Export progress JSON"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--ink-2)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
          >
            <Download className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            title="Import progress JSON"
            aria-label="Import progress JSON"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--ink-2)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
            aria-label="Import progress JSON file"
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => setConfirmReset((v) => !v)}
              title="Reset all progress"
              aria-label="Reset all progress"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-white text-[var(--ink-2)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <AnimatePresence>
              {confirmReset && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  role="dialog"
                  aria-label="Confirm reset"
                  className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-[var(--line)] bg-white/95 p-4 shadow-[var(--shadow-float)] backdrop-blur-xl"
                >
                  <p className="text-[12.5px] font-semibold text-[var(--ink)]">
                    Reset all progress?
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--ink-2)]">
                    Clears solved states, stars, and notes saved in your browser.
                  </p>
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReset();
                        setConfirmReset(false);
                      }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-rose-700"
                    >
                      Reset
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
