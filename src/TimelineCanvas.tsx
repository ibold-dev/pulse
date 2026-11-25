import { useEffect, useRef, useState } from "react";
import { buildBuckets } from "./buckets";
import type { LogEvent, Window } from "./types";

interface Props {
  events: LogEvent[];
  view: Window;
  onChange: (view: Window) => void;
}

const W = 960;
const H = 240;
const PAD = 24;

export function TimelineCanvas({ events, view, onChange }: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [drag, setDrag] = useState<{ x0: number; x1: number } | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const buckets = buildBuckets(events, view, 96);

  // Every pointer move repaints the whole canvas, including every bar and label.
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0d1119";
    ctx.fillRect(0, 0, W, H);

    const innerW = W - PAD * 2;
    const innerH = H - PAD * 2;
    const max = Math.max(...buckets.map((b) => b.count), 1);
    const bw = innerW / buckets.length;

    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      const h = (b.count / max) * innerH;
      const x = PAD + i * bw;
      const y = H - PAD - h;
      ctx.fillStyle = b.errors > 0 ? "#f85149" : "#58a6ff";
      ctx.fillRect(x + 0.5, y, Math.max(bw - 1, 1), h);
    }

    ctx.fillStyle = "#8b949e";
    ctx.font = "11px ui-monospace, monospace";
    for (let i = 0; i < buckets.length; i += 12) {
      const t = new Date(buckets[i].start);
      ctx.fillText(
        `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`,
        PAD + i * bw,
        H - 6
      );
    }

    if (drag) {
      const a = Math.min(drag.x0, drag.x1);
      const b = Math.max(drag.x0, drag.x1);
      ctx.fillStyle = "#ffd43b22";
      ctx.fillRect(a, PAD, b - a, innerH);
      ctx.strokeStyle = "#ffd43b";
      ctx.strokeRect(a + 0.5, PAD + 0.5, b - a, innerH);
    }

    if (hover != null) {
      const t = view.start + ((hover - PAD) / innerW) * (view.end - view.start);
      ctx.fillStyle = "#e6edf3";
      ctx.fillText(new Date(t).toISOString().slice(11, 19), PAD, PAD - 8);
    }
  });

  function toTime(x: number): number {
    const innerW = W - PAD * 2;
    const ratio = (x - PAD) / innerW;
    return view.start + Math.max(0, Math.min(1, ratio)) * (view.end - view.start);
  }

  return (
    <canvas
      ref={ref}
      style={{ width: "100%", maxWidth: W, cursor: "crosshair", touchAction: "none" }}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * W;
        setDrag({ x0: x, x1: x });
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * W;
        setHover(x);
        if (drag) setDrag({ ...drag, x1: x });
      }}
      onPointerUp={() => {
        if (drag) {
          const a = toTime(Math.min(drag.x0, drag.x1));
          const b = toTime(Math.max(drag.x0, drag.x1));
          if (b - a > 60_000) onChange({ start: a, end: b });
        }
        setDrag(null);
      }}
      onPointerLeave={() => setHover(null)}
    />
  );
}
