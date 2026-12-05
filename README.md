# Pulse

Internal incident timeline. Point it at a JSONL dump, brush a window, pin what
matters, export the report.

    npm install
    npm run dev      # http://localhost:5173
    npm test

The dump lives in `public/incidents.jsonl` and is regenerated with
`python3 tools/gen_log.py`.

Known issues are tracked in `docs/rfc-0004-timeline.md`.
