import { useEffect, useMemo, useState } from "react";
import { eventsInWindow } from "./buckets";
import { EventRail } from "./EventRail";
import { buildReport, downloadReport } from "./exportReport";
import { parseLog } from "./parse";
import { TimelineCanvas } from "./TimelineCanvas";
import type { LogEvent, Window } from "./types";

export default function App() {
  const [events, setEvents] = useState<LogEvent[]>([]);
  const [status, setStatus] = useState("loading");
  const [window, setWindow] = useState<Window>({ start: 0, end: 1 });
  const [pinned, setPinned] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/incidents.jsonl")
      .then((r) => r.text())
      .then((text) => {
        const parsed = parseLog(text);
        setEvents(parsed);
        if (parsed.length) {
          setWindow({ start: parsed[0].ts, end: parsed[parsed.length - 1].ts });
        }
        setStatus(`${parsed.length.toLocaleString()} events loaded`);
      })
      .catch(() => setStatus("failed to load incidents.jsonl"));
  }, []);

  const inWindow = useMemo(() => eventsInWindow(events, window), [events, window]);

  function zoom(factor: number) {
    const mid = (window.start + window.end) / 2;
    const half = ((window.end - window.start) / 2) * factor;
    setWindow({ start: mid - half, end: mid + half });
  }

  function pin(traceId: string) {
    const next = new Set(pinned);
    if (next.has(traceId)) next.delete(traceId);
    else next.add(traceId);
    setPinned(next);
  }

  return (
    <main>
      <header>
        <div>
          <h1>Pulse</h1>
          <p className="sub">incident timeline · {status}</p>
        </div>
        <div className="tools">
          <button onClick={() => zoom(0.5)}>Zoom in</button>
          <button onClick={() => zoom(2)}>Zoom out</button>
          <button
            onClick={() => setWindow({ start: events[0]?.ts ?? 0, end: events.at(-1)?.ts ?? 1 })}
          >
            Reset
          </button>
          <button className="primary" onClick={() => downloadReport(buildReport(events, window, pinned))}>
            Export report
          </button>
        </div>
      </header>

      <TimelineCanvas events={events} view={window} onChange={setWindow} />

      <section className="summary">
        <span>{inWindow.length.toLocaleString()} events</span>
        <span>{inWindow.filter((e) => e.level === "error").length.toLocaleString()} errors</span>
        <span>
          {new Date(window.start).toISOString().slice(11, 19)} –{" "}
          {new Date(window.end).toISOString().slice(11, 19)}
        </span>
      </section>

      <EventRail events={inWindow} pinned={pinned} onPin={pin} />
    </main>
  );
}
