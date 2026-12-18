#!/usr/bin/env python3
"""Slice the taxonomy and the site lists into assignment files for agents."""
import collections, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "assignments"; out.mkdir(exist_ok=True)
per_builder = int(sys.argv[1]) if len(sys.argv) > 1 else 12
per_scout = int(sys.argv[2]) if len(sys.argv) > 2 else 19
cats = collections.OrderedDict()
for line in (root / "taxonomy.tsv").read_text().splitlines():
    if not line.strip(): continue
    cat, key, hint = line.split("|", 2)
    if "already built" in hint: continue
    cats.setdefault(cat, []).append((key, hint))
n = 0
for cat, items in cats.items():
    for i in range(0, len(items), per_builder):
        n += 1
        part = i // per_builder + 1
        p = out / f"B-{cat}-{part:02d}.tsv"
        p.write_text("".join(f"{cat}|{k}|{h}\n" for k, h in items[i:i + per_builder]))
print("builder assignments:", n)
seen, hosts = set(), []
for line in (root / "catalog" / "site-lists.txt").read_text().splitlines():
    if line.startswith("#"): continue
    for h in line.split():
        if h not in seen:
            seen.add(h); hosts.append(h)
m = 0
for i in range(0, len(hosts), per_scout):
    m += 1
    (out / f"R-{m:02d}.txt").write_text("".join(f"https://{h}/\n" for h in hosts[i:i + per_scout]))
print("sites:", len(hosts), "research assignments:", m)
