#!/usr/bin/env python3
"""Turn the richest catalogued sites into whole-page template assignments
(assignments/T-NN.jsonl, six sites per file). A site is used once (template-ledger.json).
Usage: assign-templates.py [max_sites=60]"""
import glob, json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
cap = int(next((a for a in sys.argv[1:] if a.isdigit()), 60))
ledger_path = root / "assignments" / "template-ledger.json"
ledger = set(json.loads(ledger_path.read_text())) if ledger_path.exists() else set()
rows = []
for f in sorted(glob.glob(str(root / "catalog" / "sites" / "*.json"))):
    d = json.loads(pathlib.Path(f).read_text())
    els = [e for e in (d.get("elements") or []) if e.get("desc")]
    if d.get("site") in ledger or not d.get("fetched") or len(els) < 5: continue
    if not str(d.get("layout") or "").strip(): continue
    score = len(els) + 2 * sum(1 for e in els if e.get("standout")) + min(len(str(d.get("layout"))) // 80, 3)
    rows.append((score, d.get("site"), {
        "site": d.get("site"), "url": d.get("url"), "summary": d.get("summary"),
        "aesthetics": d.get("aesthetics"), "palette": d.get("palette"), "fonts": d.get("fonts"),
        "layout": d.get("layout"),
        "elements": [{"pattern": e.get("pattern"), "desc": e.get("desc")} for e in els],
        "notable": d.get("notable")}))
rows.sort(key=lambda r: (-r[0], r[1]))
rows = rows[:cap]
n = len(glob.glob(str(root / "assignments" / "T-*.jsonl")))
files = []
for i in range(0, len(rows), 6):
    n += 1
    chunk = rows[i:i + 6]
    (root / "assignments" / f"T-{n:02d}.jsonl").write_text("".join(json.dumps(o, ensure_ascii=False) + "\n" for _, _, o in chunk))
    files.append(f"T-{n:02d}({len(chunk)})")
    ledger.update(s for _, s, _ in chunk)
ledger_path.write_text(json.dumps(sorted(ledger), indent=0))
print("sites picked:", len(rows), "files:", " ".join(files))
