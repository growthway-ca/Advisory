"""Idea cards. Needs only Python 3.9+.

  python tools/ideas.py next                       show the next card
  python tools/ideas.py answer 12 yes "reason"     save an answer (yes / no)
  python tools/ideas.py list yes                   list the yes ideas (or: no, waiting)
  python tools/ideas.py show 12                    show one idea in full
  python tools/ideas.py add "title" "hook" "twist" "link or where it came from"
  python tools/ideas.py order 40 7 113             put these waiting ideas first
"""
import datetime
import json
import os
import sys
from pathlib import Path

FILE = Path(__file__).resolve().parent.parent / "ideas" / "ideas.jsonl"
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def load():
    return [json.loads(l) for l in FILE.read_text(encoding="utf-8").splitlines() if l.strip()]


def save(rows):
    tmp = FILE.with_suffix(".tmp")
    tmp.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8", newline="\n")
    os.replace(tmp, FILE)


def find(rows, n):
    for r in rows:
        if str(r["id"]) == str(n):
            return r
    sys.exit(f"No idea number {n}.")


def card(r):
    print(f"Idea {r['id']}: {r['title']}\n\nHook: {r['hook']}\nTwist: {r['twist']}")
    if r.get("evidence"):
        print(f"What was found (not fact-checked): {r['evidence']}")
    print(f"Source: {r['source'] or 'none'}")
    if r["answer"]:
        print(f"Answer: {r['answer']} on {r['answered_on']}. Reason: {r['reason'] or 'none given'}")


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    rows, cmd = load(), a[0]
    if cmd == "next":
        waiting = [r for r in rows if not r["answer"]]
        if not waiting:
            sys.exit("No cards are waiting.")
        card(waiting[0])
        print(f"\n{len(waiting)} waiting, {len(rows) - len(waiting)} answered.")
    elif cmd == "answer" and len(a) >= 3 and a[2] in ("yes", "no"):
        r = find(rows, a[1])
        r.update(answer=a[2], reason=a[3] if len(a) > 3 else None, answered_on=datetime.date.today().isoformat())
        save(rows)
        print(f"Saved: {a[2]} for idea {r['id']}.")
    elif cmd == "list" and len(a) == 2 and a[1] in ("yes", "no", "waiting"):
        for r in rows:
            if (r["answer"] or "waiting") == a[1]:
                print(f"{r['id']}. {r['title']}" + (f"  ({r['reason']})" if r["reason"] else ""))
    elif cmd == "show" and len(a) == 2:
        card(find(rows, a[1]))
    elif cmd == "add" and len(a) == 5:
        n = max((r["id"] for r in rows), default=0) + 1
        rows.append(dict(id=n, title=a[1], hook=a[2], twist=a[3], evidence="", source=a[4], answer=None, reason=None, answered_on=None))
        save(rows)
        print(f"Added as idea {n}.")
    elif cmd == "order" and len(a) > 1:
        first = [find(rows, n) for n in dict.fromkeys(a[1:])]
        if any(r["answer"] for r in first):
            sys.exit("Only waiting ideas can be moved.")
        ids = {r["id"] for r in first}
        save([r for r in rows if r["answer"]] + first + [r for r in rows if not r["answer"] and r["id"] not in ids])
        print("Order saved.")
    else:
        sys.exit(__doc__)


main()
