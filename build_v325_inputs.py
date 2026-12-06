"""Build the two generator inputs (Config_actelis-price-list.xlsx + AutoRepeaterInfo.xlsx)
from the v3.25 Access extraction JSON, so the existing gen_*.py pipeline can run.

- Prices use naListPrice (Commercial / NA, Q4 2026).
- Datasheet links are carried over from the current catalog.js by part number.
- Dotted Federal shadow PNs ("506R61334."), hidden rows (showPriceList=False),
  and zero/﻿null-price rows are dropped.
"""
import json, openpyxl

SRC = "/mnt/user-data/uploads/New_Price_Tool_v3.25/online-tool/data"
OUT_PL  = "/mnt/user-data/uploads/Config_actelis-price-list.xlsx"
OUT_ARI = "/mnt/user-data/uploads/AutoRepeaterInfo.xlsx"
DS = json.load(open("/tmp/cur_datasheets.json"))   # pn -> datasheet url (carry-over)

pl = json.load(open(f"{SRC}/price-list.json"))

# ── Region availability (PN-Region). Commercial = regionId 6. A part not listed
#    in PN-Region is not region-restricted (offered everywhere). This mirrors how
#    the Access tool narrows the Commercial price list to the Commercial region,
#    and drops the EMEA/APAC-only twins (e.g. the "<PN>." shadow rows). ────────
from collections import defaultdict
pr = json.load(open(f"{SRC}/pn-region.json"))
REGIDS = defaultdict(set)
for e in pr:
    REGIDS[str(e["partNumber"]).strip()].add(e["regionId"])
COMMERCIAL = 6
def offered_commercial(pn):
    ids = REGIDS.get(pn)
    return (not ids) or (COMMERCIAL in ids)

# ── Price list → Config_actelis-price-list.xlsx (A..F) ───────────────────────
# Region twins share a canonical PN (the base, without a trailing "."). Keep the
# Commercial-offered variant, preferring the non-dotted one, and emit it under
# the clean base PN (the actually orderable number).
best = {}   # canon pn -> (is_dotted, row)
for r in pl:
    pn = str(r["partNumber"]).strip()
    if not r.get("showPriceList", True):      # hidden in the price list
        continue
    na = r.get("naListPrice")
    if na in (None, 0, 0.0):                   # not orderable / placeholder
        continue
    if not offered_commercial(pn):             # not sold in the Commercial region
        continue
    canon = pn.rstrip(".")
    dotted = pn.endswith(".")
    cur = best.get(canon)
    if cur is None or (cur[0] and not dotted):  # prefer the non-dotted twin
        best[canon] = (dotted, r)

wb = openpyxl.Workbook(); ws = wb.active; ws.title = "Sheet1"
ws.append(["Category", "Part Number", "Description", "Comments", "Price", "Datasheet"])
for canon, (dotted, r) in best.items():
    ws.append([r.get("category", ""), canon, r.get("description", ""),
               r.get("comments", ""), r.get("naListPrice"), DS.get(canon, "")])
wb.save(OUT_PL)
print(f"price list: {len(best)} Commercial parts -> {OUT_PL}")

# ── AutoRepeaterInfo → AutoRepeaterInfo.xlsx ─────────────────────────────────
ari = json.load(open(f"{SRC}/auto-repeater-info.json"))
cols = ["Part Number", "Description", "PN Type", "Region", "NumPairs", "NumHSL",
        "SFP Info", "SFP Qty/Mode", "Power Input", "OEM"]
keymap = {"Part Number": "partNumber", "Description": "description", "PN Type": "pnType",
          "Region": "region", "NumPairs": "numPairs", "NumHSL": "numHSL",
          "SFP Info": "sfpInfo", "SFP Qty/Mode": "sfpQtyMode",
          "Power Input": "powerInput", "OEM": "oem"}
wb2 = openpyxl.Workbook(); ws2 = wb2.active; ws2.title = "AutoRepeaterInfo"
ws2.append(cols)
for r in ari:
    row = []
    for c in cols:
        v = r.get(keymap[c])
        # Empty strings in JSON were NULL cells in Access. Restore None so the
        # region/attribute filters see "not set" rather than "".
        if v == "":
            v = None
        row.append(v)
    ws2.append(row)
wb2.save(OUT_ARI)
print(f"ARI: {len(ari)} rows -> {OUT_ARI}")
