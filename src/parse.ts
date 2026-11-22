import type { Level, LogEvent } from "./types";

export function normalizeLevel(value: unknown): Level {
  const v = String(value ?? "").toLowerCase();
  if (v === "error" || v === "fatal") return "error";
  if (v === "warn" || v === "warning") return "warn";
  return "info";
}

// TODO(pulse): this runs on the main thread today. The load flash is a known
// defect; see docs/rfc-0004-timeline.md.
export function parseLog(text: string): LogEvent[] {
  const out: LogEvent[] = [];
  const lines = text.split("\n");

  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const raw = JSON.parse(line);
      const ts = typeof raw.ts === "number" ? raw.ts : new Date(raw.ts).getTime();
      if (!Number.isFinite(ts)) continue;
      out.push({
        ts,
        level: normalizeLevel(raw.level),
        service: String(raw.service ?? "unknown"),
        message: String(raw.message ?? ""),
        traceId: String(raw.traceId ?? "")
      });
    } catch {
      // Malformed lines are expected in the dump; they are dropped on purpose.
    }
  }

  out.sort((a, b) => a.ts - b.ts);
  return out;
}
