#!/usr/bin/env python3
"""Generate the messy incident dump used by Pulse."""
import json
import random
from datetime import datetime, timedelta, timezone

random.seed(20260412)
start = datetime(2026, 4, 12, 12, 0, tzinfo=timezone.utc)
services = ["checkout", "ledger", "api", "worker", "postgres"]
messages = [
    "request completed",
    "timeout calling ledger",
    "connection reset by peer",
    "retry scheduled",
    "slow query 1820ms",
    "invoice total mismatch",
    "checkout completed",
    "pool exhausted",
]
out = []
count = 150000
for i in range(count):
    ts = start + timedelta(seconds=random.randint(0, 6 * 3600))
    # An incident burst between 14:05 and 14:35.
    if 2 * 3600 + 300 < (ts - start).total_seconds() < 2 * 3600 + 2100 and random.random() < 0.6:
        level = "error"
    else:
        level = random.choices(["info", "warn", "error"], [70, 20, 10])[0]
    event = {
        "ts": ts.isoformat().replace("+00:00", "Z"),
        "level": level,
        "service": random.choice(services),
        "message": random.choice(messages),
        "traceId": f"tr-{random.randint(1, 40000):05d}",
    }
    out.append(json.dumps(event))

# Messy input: out of order, duplicates and malformed lines.
random.shuffle(out)
for i in range(0, count, 997):
    out.insert(i, out[i])
for i in range(0, count, 1500):
    out[i] = '{"ts": "not-a-date", "level": "error"'
for i in range(0, count, 2300):
    out[i] = json.dumps({"ts": out[i][:4], "level": "warn"})

with open("public/incidents.jsonl", "w") as fh:
    fh.write("\n".join(out) + "\n")
print("wrote", len(out), "lines")
