// ════════════════════════════════════════════════════════════════════════════
//  COMPATIBILITY MATRIX  (advisory layer)
//
//  Source: Actelis_Compatibility_Matrix.xlsx, built from 44 Actelis QIG/QIS/
//  user-manual PDFs (see compat-matrix.json → generatedNote). It documents,
//  per device, which parts are:
//    REQ  required        INC  included in the box
//    OPT  optional         COND conditional (see note)       X  documented NOT compatible
//  A part/device combo ABSENT from the matrix is simply undocumented — it is
//  NOT the same as X and must not be treated as incompatible.
//
//  We use it as an advisory overlay on top of the AutoRepeaterInfo engine:
//  drop parts marked X for the device, surface REQ/INC/OPT/COND as
//  "recommended", and group optics by the matrix's own SFP sub-categories.
//  Devices the matrix doesn't document fall back to the engine unchanged.
// ════════════════════════════════════════════════════════════════════════════
import MATRIX from "./compat-matrix.js";

const norm = (s) => (s || "").toUpperCase().replace(/\([^)]*\)/g, "").replace(/[^A-Z0-9]/g, "");

// part number → column name, and normalised model token → column name
const byPn = {};
const byToken = {};
for (const col of MATRIX.deviceColumns) {
  (col.modelPNs || []).forEach((p) => { byPn[p] = col.name; });
  for (const tok of col.name.split("/")) {
    const n = norm(tok);
    if (n.length >= 4 && !byToken[n]) byToken[n] = col.name;
  }
}
const partByPn = {};
for (const p of MATRIX.parts) partByPn[p.partNumber] = p;

// Resolve one of our devices to a matrix column: part number first, then an
// exact normalised model-name token, then the device's base model prefix.
export function matrixColumnFor(device) {
  if (!device) return null;
  if (byPn[device.pn]) return byPn[device.pn];
  const n = norm(device.model);
  if (byToken[n]) return byToken[n];
  const base = norm((device.model || "").split(/[-\s(]/)[0]);
  if (base.length >= 4 && byToken[base]) return byToken[base];
  return null;
}
export const hasMatrix = (device) => !!matrixColumnFor(device);

// Status of a part for a column: "REQ" | "INC" | "OPT" | "COND" | "X" | null.
export function partStatus(colName, partPn) {
  const p = partByPn[partPn];
  if (!p || !colName) return null;
  const c = p.compat && p.compat[colName];
  return c ? c.status : null;
}
export function partNote(colName, partPn) {
  const p = partByPn[partPn];
  const c = p && p.compat && p.compat[colName];
  return c ? (c.note || "") : "";
}
// The matrix's own category for a part, e.g. "SFP - 1G (GE)", "Power", "G.hn".
export function partCategory(partPn) {
  const p = partByPn[partPn];
  return p ? p.category : null;
}

const REC = new Set(["REQ", "INC", "OPT", "COND"]);
const RANK = { REQ: 0, INC: 1, OPT: 2, COND: 3 };

// Overlay the matrix on a list of option objects {pn,...} for one device:
//  - drop options the matrix marks X (documented not compatible)
//  - tag each with { matrixStatus, recommended, matrixNote, matrixCategory }
//  - sort recommended-first (REQ→INC→OPT→COND), then undocumented, keeping
//    original order within each group
// Returns the original list untouched when the device isn't in the matrix.
// Every part the matrix marks REQ/INC/OPT/COND for a device, as accessory
// candidates {pn, status, note, category, desc}. Pseudo-entries the matrix uses
// for non-orderable items ("(customer supplied)", "(3rd party)", "(not in docs)")
// are skipped — they have no real part number. This lets the GL800/GL900/GL9000
// lines (absent from AutoRepeaterInfo) surface their coax SFPs, CPEs, cables and
// power the same way the node wizard does for ML/GL5-7 units.
export function matrixAccessoriesFor(device) {
  const col = matrixColumnFor(device);
  if (!col) return [];
  const out = [];
  for (const p of MATRIX.parts) {
    const c = p.compat && p.compat[col];
    if (!c || !REC.has(c.status)) continue;
    const pn = (p.partNumber || "").trim();
    if (!pn || /[()\s]/.test(pn)) continue;   // skip pseudo / non-orderable rows
    out.push({ pn, status: c.status, note: c.note || "",
               category: p.category || "", desc: p.description || "" });
  }
  return out;
}

export function curateOptions(device, options) {
  const col = matrixColumnFor(device);
  if (!col) return options;
  const kept = [];
  options.forEach((o, i) => {
    const st = partStatus(col, o.pn);
    if (st === "X") return; // documented incompatible — drop
    kept.push({
      ...o,
      matrixStatus: st,
      recommended: REC.has(st),
      // Non-RoHS units are all EOL, so the "RoHS (501RGxxxx) only / non-RoHS …"
      // caveat the matrix carries is no longer relevant (Michal #18).
      matrixNote: /non-?rohs/i.test(partNote(col, o.pn)) ? "" : partNote(col, o.pn),
      matrixCategory: partCategory(o.pn),
      _i: i,
    });
  });
  kept.sort((a, b) => {
    const ra = a.matrixStatus ? RANK[a.matrixStatus] : 90;
    const rb = b.matrixStatus ? RANK[b.matrixStatus] : 90;
    return ra - rb || a._i - b._i;
  });
  return kept.map(({ _i, ...o }) => o);
}
