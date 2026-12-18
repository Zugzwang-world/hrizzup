#!/usr/bin/env python3
"""Turn research observations into builder assignments (assignments/O-NN.jsonl).

Picks observations that are new patterns or marked standout, skips ones already assigned
in an earlier round (assignments/observed-ledger.json), groups them by category and writes
files of up to N lines.
Usage: assign-observed.py [per_file=10] [--wide] [--max=N] [--known=3] [--new=2] [--minlen=70]

--wide also takes observations that are neither new nor standout when their description is
specific enough (70 characters or more). Every round keeps at most three takes per known
pattern and two per new idea, counted over all rounds, and at most six per site per round.
"""
import collections, glob, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
per = int(next((a for a in sys.argv[1:] if a.isdigit()), 10))
ledger_path = root / "assignments" / "observed-ledger.json"
ledger = set(json.loads(ledger_path.read_text())) if ledger_path.exists() else set()
cats = [l.split("|")[0] for l in (root / "taxonomy.tsv").read_text().splitlines() if l.strip()]
valid = set(cats)
wide = "--wide" in sys.argv
def opt(name, default):
    return int(next((a.split("=")[1] for a in sys.argv[1:] if a.startswith(f"--{name}=")), default))
cap, cap_known, cap_new, minlen = opt("max", 10 ** 6), opt("known", 3), opt("new", 2), opt("minlen", 70)
picked = collections.OrderedDict()
seen_new = collections.Counter()
taken = collections.Counter(k.split("|")[1] for k in ledger)   # takes per pattern so far
cands = []
for f in sorted(glob.glob(str(root / "catalog" / "sites" / "*.json"))):
    try: d = json.loads(pathlib.Path(f).read_text())
    except Exception: continue
    if not d.get("fetched"): continue
    for e in d.get("elements", []) or []:
        pat = str(e.get("pattern", "")).strip()
        desc = str(e.get("desc") or "").strip()
        if not pat or not desc: continue
        is_new = pat.startswith("new:")
        rank = 0 if is_new else 1 if e.get("standout") else 2
        if rank == 2 and not (wide and len(desc) >= minlen): continue
        key = f"{d.get('site')}|{pat}|{e.get('where')}"
        if key in ledger: continue
        cat = e.get("category") if e.get("category") in valid else "content"
        cands.append((rank, -len(desc), key, pat, is_new, d.get("site"), {
            "category": cat, "pattern": pat, "site": d.get("site"),
            "where": e.get("where") or d.get("url"), "desc": desc,
            "standout": bool(e.get("standout"))}))
per_site = collections.Counter()
total = 0
for rank, _, key, pat, is_new, site, obj in sorted(cands, key=lambda c: c[:3]):
    if total >= cap: break
    if taken[pat] >= (cap_new if is_new else cap_known): continue
    if per_site[site] >= 6: continue
    taken[pat] += 1; per_site[site] += 1; total += 1
    picked.setdefault(obj["category"], []).append((key, obj))
existing = sorted(glob.glob(str(root / "assignments" / "O-*.jsonl")))
n = len(existing)
flat = [item for cat in picked for item in picked[cat]]
files = []
for i in range(0, len(flat), per):
    n += 1
    p = root / "assignments" / f"O-{n:02d}.jsonl"
    p.write_text("".join(json.dumps(o, ensure_ascii=False) + "\n" for _, o in flat[i:i + per]))
    files.append(p.name)
    ledger.update(k for k, _ in flat[i:i + per])
ledger_path.write_text(json.dumps(sorted(ledger), indent=0))
print("observations picked:", len(flat), "by category:", {c: len(v) for c, v in picked.items()})
print("files:", " ".join(files))
