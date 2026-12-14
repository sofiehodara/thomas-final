"""Convert the two clean spreadsheets to JSON (all columns kept)."""
import json, openpyxl, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
for name, out in [("Popeyes Nutrition Clean.xlsx", "popeyes.json"), ("Dunkin Nutrition Clean.xlsx", "dunkin.json")]:
    ws = openpyxl.load_workbook(root / "data" / name, data_only=True).worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    head = rows[0]
    items = [dict(zip(head, r)) for r in rows[1:] if r[0] is not None]
    (root / "src" / "data" / out).write_text(json.dumps(items, indent=1, ensure_ascii=False), encoding="utf-8")
    print(out, len(items), "rows,", len(head), "columns")
