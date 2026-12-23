import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw, Timer, X } from "lucide-react";

const PRESETS = [
  { label: "15m", seconds: 15 * 60 },
  { label: "25m", seconds: 25 * 60 },
  { label: "45m", seconds: 45 * 60 },
];

export function FocusTimer({ onComplete }: { onComplete: (msg: string) => void }) {
  const [open, setOpen] = useState(false);
  const [totalSec, setTotalSec] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onComplete("Focus session complete — take a short break.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, onComplete]);

  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  const pct = totalSec > 0 ? ((totalSec - remaining) / totalSec) * 100 : 0;

  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (circ * pct) / 100;

  const selectPreset = (sec: number) => {
    setRunning(false);
    setTotalSec(sec);
    setRemaining(sec);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Interview focus timer"
        aria-label="Toggle focus timer"
        className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition tabular-nums ${
          running
            ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
            : "border-[var(--line)] bg-white text-[var(--ink-2)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
        }`}
      >
        <Timer className="h-3.5 w-3.5" />
        <span className={running ? "inline" : "hidden lg:inline"}>
          {running || remaining !== totalSec ? `${mins}:${secs}` : "Timer"}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            role="dialog"
            aria-label="Focus timer"
            className="absolute right-0 top-11 z-40 w-64 rounded-2xl border border-[var(--line)] bg-white/95 p-4 shadow-[var(--shadow-float)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                Focus Timer
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close timer"
                className="rounded-md p-1 text-[var(--ink-3)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="my-3.5 flex items-center justify-center gap-3.5">
              <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
                <circle
                  cx="22"
                  cy="22"
                  r={r}
                  fill="none"
                  stroke="#E9F0E7"
                  strokeWidth="3.5"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={r}
                  fill="none"
                  stroke="#2F7D5B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  className="transition-[stroke-dashoffset] duration-500 ease-linear"
                />
              </svg>
              <span className="text-[28px] font-semibold tracking-tight text-[var(--ink)] tabular-nums">
                {mins}:{secs}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-0.5">
              {PRESETS.map((p) => {
                const active = totalSec === p.seconds;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => selectPreset(p.seconds)}
                    className={`rounded-lg py-1 text-[11.5px] font-semibold transition ${
                      active
                        ? "bg-white text-[var(--ink)] shadow-xs"
                        : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (remaining === 0) setRemaining(totalSec);
                  setRunning((r) => !r);
                }}
                className="inline-flex h-8.5 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] text-[12px] font-semibold text-white transition hover:bg-[var(--brand-hover)]"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Start
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRemaining(totalSec);
                }}
                aria-label="Reset timer"
                className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink-2)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
