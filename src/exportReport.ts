import { bucketWidth, eventsInWindow } from "./buckets";
import type { LogEvent, Window } from "./types";

export function buildReport(
  events: LogEvent[],
  window: Window,
  pinned: Set<string>
): string {
  const inWindow = eventsInWindow(events, window);
  const errors = inWindow.filter((e) => e.level === "error");
  const width = bucketWidth(window, 96);
  const lines: string[] = [];

  lines.push("# Incident timeline report");
  lines.push("");
  lines.push(`Window: ${new Date(window.start).toISOString()} → ${new Date(window.end).toISOString()}`);
  lines.push(`Bucket width: ${Math.round(width / 1000)}s`);
  lines.push(`Events: ${inWindow.length.toLocaleString()} (${errors.length.toLocaleString()} errors)`);
  lines.push("");
  lines.push("## Pinned events");
  lines.push("");
  const pinnedEvents = inWindow.filter((e) => pinned.has(e.traceId)).slice(0, 40);
  for (const e of pinnedEvents) {
    lines.push(`- ${new Date(e.ts).toISOString().slice(11, 19)} [${e.level}] ${e.service}: ${e.message}`);
  }
  if (!pinnedEvents.length) lines.push("- none");
  lines.push("");
  return lines.join("\n");
}

export function downloadReport(markdown: string) {
  const blob = new Blob([markdown], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "incident-report.md";
  a.click();
  URL.revokeObjectURL(url);
}
