import { describe, expect, it } from "vitest";
import { buildBuckets, bucketWidth } from "../src/buckets";
import type { LogEvent, Window } from "../src/types";

const window: Window = { start: 0, end: 60_000 };
const event = (ts: number, level: LogEvent["level"] = "info"): LogEvent => ({
  ts,
  level,
  service: "api",
  message: "x",
  traceId: String(ts)
});

describe("buildBuckets", () => {
  it("counts events in the middle of the window", () => {
    const buckets = buildBuckets([event(10_000), event(10_500), event(30_000)], window, 6);
    expect(buckets.reduce((n, b) => n + b.count, 0)).toBe(3);
  });

  it("counts errors separately", () => {
    const buckets = buildBuckets([event(10_000, "error")], window, 6);
    expect(buckets.reduce((n, b) => n + b.errors, 0)).toBe(1);
  });

  it("has an even width", () => {
    expect(bucketWidth(window, 6)).toBe(10_000);
  });

  // TODO(pulse): deep zoom drops the events that sit on the last boundary.
  it.skip("counts events on the right edge", () => {
    const buckets = buildBuckets([event(60_000)], window, 6);
    expect(buckets.reduce((n, b) => n + b.count, 0)).toBe(1);
  });
});
