import type { Bucket, LogEvent, Window } from "./types";

export function bucketCount(window: Window, targetBuckets: number): number {
  return targetBuckets;
}

export function bucketWidth(window: Window, targetBuckets: number): number {
  return (window.end - window.start) / targetBuckets;
}

// NOTE: the deep-zoom counts drift; docs/rfc-0004-timeline.md section 3.
export function buildBuckets(
  events: LogEvent[],
  window: Window,
  targetBuckets: number
): Bucket[] {
  const width = bucketWidth(window, targetBuckets);
  const buckets: Bucket[] = [];
  for (let i = 0; i < targetBuckets; i++) {
    buckets.push({
      start: window.start + i * width,
      end: window.start + (i + 1) * width,
      count: 0,
      errors: 0
    });
  }

  for (const event of events) {
    const index = Math.floor((event.ts - window.start) / width);
    const bucket = buckets[index];
    if (!bucket) continue;
    bucket.count += 1;
    if (event.level === "error") bucket.errors += 1;
  }

  return buckets;
}

export function eventsInWindow(events: LogEvent[], window: Window): LogEvent[] {
  const out: LogEvent[] = [];
  for (const event of events) {
    if (event.ts >= window.start && event.ts <= window.end) out.push(event);
  }
  return out;
}
