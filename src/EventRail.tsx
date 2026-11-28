import type { LogEvent } from "./types";

interface Props {
  events: LogEvent[];
  pinned: Set<string>;
  onPin: (traceId: string) => void;
}

export function EventRail({ events, pinned, onPin }: Props) {
  const shown = events.slice(0, 300);

  return (
    <div className="rail">
      <div className="railHead">
        <span>{events.length.toLocaleString()} events in window</span>
        <span>{pinned.size} pinned</span>
      </div>
      <ul>
        {shown.map((event) => (
          <li key={event.traceId + event.ts} className={event.level}>
            <button
              className={pinned.has(event.traceId) ? "pin on" : "pin"}
              onClick={() => onPin(event.traceId)}
              aria-label="Pin event"
            >
              ●
            </button>
            <time>{new Date(event.ts).toISOString().slice(11, 19)}</time>
            <span className="svc">{event.service}</span>
            <span className="msg">{event.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
