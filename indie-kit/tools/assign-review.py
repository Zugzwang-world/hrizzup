#!/usr/bin/env python3
"""Slice every component that is not yet in a review file into new assignments/V-*.txt
files (one component id per line, at most 26 per file). Small leftovers from several
categories are merged into V-mixed-N files. Usage: assign-review.py"""
import collections, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
done = set()
for f in root.glob("assignments/V-*.txt"):
    done.update(l.strip() for l in f.read_text().splitlines() if l.strip())
todo = collections.defaultdict(list)
for m in sorted(root.glob("components/*/*/meta.json")):
    cid = f"{m.parts[-3]}/{m.parts[-2]}"
    if cid not in done: todo[m.parts[-3]].append(cid)
count = collections.Counter(f.name[:-4].rsplit("-", 1)[0] for f in root.glob("assignments/V-*.txt"))
small, out = [], []
def write(prefix, ids):
    cap = 11 if prefix == "V-templates" else 26      # whole pages take longer to review
    k = -(-len(ids) // cap); size = -(-len(ids) // k)
    for i in range(0, len(ids), size):
        count[prefix] += 1
        name = f"{prefix}-{count[prefix]}"
        (root / "assignments" / f"{name}.txt").write_text("\n".join(ids[i:i + size]) + "\n")
        out.append(f"{name}({len(ids[i:i + size])})")
for cat, ids in sorted(todo.items()):
    if len(ids) < 9: small += ids
    else: write(f"V-{cat}", ids)
if small: write("V-mixed", small)
print("new review slices:", " ".join(out) or "none")
