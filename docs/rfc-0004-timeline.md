# RFC 0004 — incident timeline

Status: partially implemented.

## Why

On-call needs to turn a raw log dump into a reviewed incident narrative. Pulse
draws one bar per bucket, lets you brush a window, pin the events that matter,
and export a Markdown report.

## Constraints

- 150,000 events in the dump we have today; production is larger.
- The timeline must stay interactive while dragging: 16 ms per frame.
- Initial load under 2 s on the reference laptop.
- Bucket counts must match the raw log within 0.5 % at every zoom.

## Known defects (open)

1. Parsing 150,000 lines runs on the main thread on load; the page freezes.
2. The canvas redraws every bar on every pointer move.
3. Bucket counts drift at deep zoom: the boundary index is not clamped.
4. Pinning an event re-renders the whole rail.

## Out of scope

Live tailing, window comparison, saved filters and the query language are
planned for later tasks in this chain.
