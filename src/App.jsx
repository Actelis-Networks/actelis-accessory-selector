import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  DEVICES, CATEGORIES, buildSlots, priceOf, fmtUsd, descriptionOf,
} from "./catalog.js";
import Icon from "./Icon.jsx";
import { exportBomPdf, exportBomExcel, copyBom } from "./exports.js";

// ─── Design tokens (match the Actelis Price Tool) ────────────────────────────
const C = {
  navy: "#0B1D3A", navy2: "#0B2343", amber: "#D97706", orange: "#E8600A",
  ink: "#1A2035", muted: "#64748B", faint: "#94A3B8",
  border: "#E2E8F0", bg: "#F8FAFC", amberBg: "#FFFBEB", green: "#10B981",
};
// Bundled with the app rather than hot-linked from actelis.com: the old
// wp-content GIF was removed when the website was updated, which showed a broken
// image. Served from the app's own base path (works under the GitHub Pages
// subdirectory and inside the WordPress iframe alike).
const LOGO = ((typeof import.meta !== "undefined" && import.meta.env?.BASE_URL) || "/") + "actelis-logo.png";
// The Access quote tool filters every PSU and cable list by QuoteRegion. This
// build targets NA only, so the accessory data in ari.js is pre-filtered to NA
// and the region is fixed rather than selectable — offering other regions would
// imply a catalog we haven't loaded.
const REGION = "Commercial (North America)";
// Data provenance shown in the header, from the Price Tool v3.25 meta
// (toolVersion V3.25, price list Q4 2026).
const TOOL_VERSION = "v3.25";
const PRICE_LIST = "Q4 2026";
// Scroll the page to the configurator after committing/editing a device. Guarded
// because jsdom (tests) and iframes may not implement scrollTo.
function scrollTop() {
  try { if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" }); }
  catch { /* no-op */ }
}

const font = "'Segoe UI', system-ui, -apple-system, sans-serif";

// ─── Small reusable bits ─────────────────────────────────────────────────────
// Advisory badge from the Actelis compatibility matrix. REQ/INC/OPT/COND come
// from the device's QIG/QIS; parts documented incompatible are dropped upstream.
const MATRIX_BADGE = {
  REQ:  { label: "Required", bg: "#fde8e4", fg: "#b23316" },
  INC:  { label: "Included", bg: "#e3f1e6", fg: "#1f7a37" },
  OPT:  { label: "Recommended", bg: "#e6eef7", fg: "#1b4d82" },
  COND: { label: "Conditional", bg: "#fff3d9", fg: "#8a6400" },
};
function MatrixBadge({ status }) {
  const b = MATRIX_BADGE[status];
  if (!b) return null;
  return (
    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.2, padding: "1px 7px",
                   borderRadius: 999, background: b.bg, color: b.fg, whiteSpace: "nowrap" }}>
      {b.label}
    </span>
  );
}
function DatasheetLink({ href, small }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" title="Open datasheet"
       onClick={(e) => e.stopPropagation()}
       style={{ display: "inline-flex", alignItems: "center", color: C.orange,
                textDecoration: "none", fontSize: small ? 11 : 12, fontWeight: 600 }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ marginRight: small ? 0 : 4 }}>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"
              stroke={C.orange} strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke={C.orange} strokeWidth="1.8" strokeLinejoin="round"/>
      </svg>
      {!small && "Datasheet"}
    </a>
  );
}

// A product thumbnail.
//
// Photos are convention-based: drop a file into public/img/ and it appears — no
// catalog edit needed. Two names are accepted, tried in order:
//    public/img/501RG0046.png   (part number)
//    public/img/ML624.png       (model)
// so existing artwork named by model works without renaming. If neither loads
// we fall back to the on-brand SVG silhouette, which means the tool always
// looks finished and photos can be added a few at a time.
function ProductImage({ item, size = 56 }) {
  const [step, setStep] = useState(0);

  const sources = useMemo(() => {
    // Vite replaces import.meta.env at build time; guard it so the component
    // also renders under plain Node (the SSR smoke test).
    const base = (typeof import.meta !== "undefined" && import.meta.env?.BASE_URL) || "/";
    const list = [];
    if (item?.image) list.push(item.image);
    if (item?.pn) list.push(`${base}img/${item.pn}.png`);
    if (item?.model && item.model !== item.pn) list.push(`${base}img/${item.model}.png`);
    return list;
  }, [item?.image, item?.pn, item?.model]);

  // Restart the chain when the part changes, or a failure would stick.
  useEffect(() => { setStep(0); }, [sources]);

  if (step >= sources.length) return <Icon name={item?.icon || "node"} size={size} />;
  // Photos sit on a white tile. Cards are white but the selected state is amber
  // tinted, so without this a white-background photo would show as a hard box
  // against the amber. The tile means transparent PNGs and plain white-backdrop
  // photos both look right — background removal is optional, not required.
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
                   width: size, height: size, background: "#fff", borderRadius: 6,
                   overflow: "hidden" }}>
      <img src={sources[step]} alt={item?.model || item?.pn || ""}
           onError={() => setStep(s => s + 1)}
           style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </span>
  );
}

// A small count badge on a filter tab — with a dozen tabs it's useful to see
// how many devices are behind each before clicking.
const Count = ({ n, on }) => (
  <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 700,
                 color: on ? "rgba(255,255,255,0.75)" : C.faint }}>{n}</span>
);

// ═════════════════════════════════════════════════════════════════════════════
//  DEVICE SELECTION MODAL
// ═════════════════════════════════════════════════════════════════════════════
function DeviceModal({ onPick, onClose }) {
  const [tab, setTab] = useState("ALL");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return DEVICES.filter(d =>
      (tab === "ALL" || d.cat === tab) &&
      (!t || d.model.toLowerCase().includes(t) || d.desc.toLowerCase().includes(t) || d.pn.toLowerCase().includes(t))
    );
  }, [tab, q]);

  return (
    <Overlay onClose={onClose}>
      <div style={{ padding: "18px 22px", borderBottom: `1px solid ${C.border}`, display: "flex",
                    alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ margin: 0, fontSize: 20, color: C.ink, fontWeight: 700 }}>Select device</h2>
        <CloseBtn onClose={onClose} />
      </div>

      <div style={{ padding: "16px 22px 0" }}>
        <div style={{ position: "relative", marginBottom: 14 }}>
          <span style={{ position: "absolute", left: 2, top: 6, color: C.faint }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke={C.faint} strokeWidth="2"/>
              <path d="m20 20-3-3" stroke={C.faint} strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </span>
          <input autoFocus value={q} onChange={e => setQ(e.target.value)}
                 placeholder="Search for a model or part number"
                 style={{ width: "100%", padding: "6px 6px 8px 26px", border: "none",
                          borderBottom: `2px solid ${C.navy}`, fontSize: 15, outline: "none",
                          fontFamily: font, color: C.ink, background: "transparent" }} />
        </div>
        {/* Tabs come from CATEGORY_FILTER. Labels render as written in the
            mapping rather than upper-cased: there are a dozen of them now and
            names like "Fiber Rackmount L2 Switches" get unreadably wide in caps. */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
          <Tab active={tab === "ALL"} onClick={() => setTab("ALL")}>
            All <Count n={DEVICES.length} on={tab === "ALL"} />
          </Tab>
          {CATEGORIES.map(cat => {
            const n = DEVICES.filter(d => d.cat === cat.key).length;
            return (
              <Tab key={cat.key} active={tab === cat.key} onClick={() => setTab(cat.key)}>
                {cat.label} <Count n={n} on={tab === cat.key} />
              </Tab>
            );
          })}
        </div>
      </div>

      <div style={{ overflowY: "auto", padding: "6px 10px 12px" }}>
        {list.length === 0 && (
          <div style={{ padding: 30, textAlign: "center", color: C.muted, fontSize: 14 }}>
            No devices match “{q}”. Try a different model or clear the filter.
          </div>
        )}
        {list.map(d => (
          <div key={d.pn} onClick={() => onPick(d)}
               style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 12px",
                        borderRadius: 10, cursor: "pointer" }}
               onMouseEnter={e => (e.currentTarget.style.background = C.bg)}
               onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
            <div style={{ flexShrink: 0 }}><ProductImage item={d} size={46} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: C.ink, fontSize: 15 }}>{d.model}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{d.desc}</div>
            </div>
            <code style={{ fontSize: 11, color: C.faint }}>{d.pn}</code>
            <DatasheetLink href={d.datasheet} />
          </div>
        ))}
      </div>
    </Overlay>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
//  ACCESSORY PICKER MODAL (per slot)
// ═════════════════════════════════════════════════════════════════════════════
function AccessoryModal({ slot, current, onApply, onClose }) {
  // current: for single → pn|null; for multi → array of {pn,qty}
  const [multi, setMulti] = useState(
    slot.multi ? Object.fromEntries((current || []).map(x => [x.pn, x.qty])) : {}
  );
  const [single, setSingle] = useState(slot.multi ? null : (current || null));

  const toggleMulti = (pn) =>
    setMulti(m => {
      const n = { ...m };
      if (n[pn]) delete n[pn]; else n[pn] = 1;
      return n;
    });
  // slot.maxQty is the unit's actual cage count, from AutoRepeaterInfo's
  // "SFP Qty/Mode" column. It's advisory rather than a hard limit: ordering
  // spares beyond the port count is legitimate, and the BOM's quantity field is
  // free-entry, so clamping here would silently undo an edit made there. The
  // count below turns amber instead.
  const cap = slot.maxQty || 0;
  const used = Object.entries(multi).reduce((s, [, q]) => s + q, 0);
  const over = cap ? used > cap : false;

  const setQty = (pn, v) =>
    setMulti(m => ({ ...m, [pn]: Math.max(1, Math.min(9999, v | 0)) }));

  const apply = () => {
    if (slot.multi) onApply(Object.entries(multi).map(([pn, qty]) => ({ pn, qty })));
    else onApply(single);
  };

  return (
    <Overlay onClose={onClose} width={620}>
      <div style={{ padding: "18px 22px", borderBottom: `1px solid ${C.border}`, display: "flex",
                    alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 19, color: C.ink, fontWeight: 700 }}>{slot.label}</h2>
          {slot.note && <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{slot.note}</div>}
        </div>
        <CloseBtn onClose={onClose} />
      </div>

      <div style={{ overflowY: "auto", padding: "12px 16px" }}>
        {!slot.multi && (
          <button onClick={() => setSingle(null)}
                  style={optRow(single === null)}>
            <div style={{ width: 40 }} />
            <div style={{ flex: 1, fontWeight: 600, color: C.ink, fontSize: 13 }}>None</div>
          </button>
        )}
        {slot.options.map(o => {
          const on = slot.multi ? !!multi[o.pn] : single === o.pn;
          return (
            <div key={o.pn} style={optRow(on)}
                 onClick={() => slot.multi ? toggleMulti(o.pn) : setSingle(o.pn)}>
              <div style={{ width: 40, flexShrink: 0 }}><ProductImage item={o} size={38} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: C.ink, fontSize: 13, display: "flex",
                              alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                  <span>{o.model}</span>
                  {o.recommended && <MatrixBadge status={o.matrixStatus} />}
                </div>
                <div style={{ fontSize: 11.5, color: C.muted }}>{o.desc}</div>
                {o.matrixNote && (
                  <div style={{ fontSize: 10.5, color: C.orange, marginTop: 2 }}>{o.matrixNote}</div>
                )}
                <code style={{ fontSize: 10.5, color: C.faint }}>{o.pn}</code>
              </div>
              <DatasheetLink href={o.datasheet} small />
              {slot.multi && on && (
                <input type="number" min={1} value={multi[o.pn]}
                       onClick={e => e.stopPropagation()}
                       onChange={e => setQty(o.pn, +e.target.value)}
                       style={{ width: 52, marginLeft: 10, padding: "5px 6px", border: `1px solid ${C.border}`,
                                borderRadius: 6, fontSize: 13, textAlign: "center", fontFamily: font }} />
              )}
            </div>
          );
        })}
      </div>

      <div style={{ padding: "12px 22px", borderTop: `1px solid ${C.border}`, display: "flex",
                    justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 12, color: over ? C.orange : C.muted }}>
          {slot.maxQty
            ? over
              ? `${used} selected — this unit has only ${cap} port${cap > 1 ? "s" : ""}.`
              : `${used} of ${cap} port${cap > 1 ? "s" : ""} used`
            : ""}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={btnGhost}>Cancel</button>
          <button onClick={apply} style={btnPrimary}>Apply</button>
        </div>
      </div>
    </Overlay>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
//  DEVICE DETAIL — opened by clicking the device card. Shows the product photo
//  large plus its key facts. Changing the device is deliberately NOT wired here;
//  that's the "Change device" button's job, so clicking the picture never throws
//  away a configuration you're part-way through.
// ═════════════════════════════════════════════════════════════════════════════
function DeviceDetail({ device, onClose, onChange }) {
  if (!device) return null;
  const price = priceOf(device.pn);
  const cat = (CATEGORIES.find(c => c.key === device.cat) || {}).label;

  return (
    <Overlay onClose={onClose} width={620}>
      <div style={{ padding: "18px 22px", borderBottom: `1px solid ${C.border}`,
                    display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 18, color: C.navy }}>{device.model}</div>
          {cat && <div style={{ fontSize: 12, color: C.faint, textTransform: "uppercase",
                                letterSpacing: 0.4, marginTop: 2 }}>{cat}</div>}
        </div>
        <button onClick={onClose} title="Close"
                style={{ background: "none", border: "none", cursor: "pointer", color: C.muted,
                         padding: 4, display: "inline-flex" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div style={{ padding: 22, overflowY: "auto" }}>
        <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 12,
                      padding: 18, display: "flex", alignItems: "center", justifyContent: "center",
                      marginBottom: 18 }}>
          <ProductImage item={device} size={260} />
        </div>

        <div style={{ fontSize: 14.5, color: C.ink, lineHeight: 1.55, marginBottom: 16 }}>
          {device.spec || device.desc}
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <tbody>
            <Row k="Part number" v={<code style={{ color: C.navy2 }}>{device.pn}</code>} />
            <Row k="List price" v={fmtUsd(price)} />
            <Row k="Region" v={REGION} />
          </tbody>
        </table>
      </div>

      <div style={{ padding: "12px 22px", borderTop: `1px solid ${C.border}`, display: "flex",
                    justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <DatasheetLink href={device.datasheet} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onChange} style={btnGhost}>Change device</button>
          <button onClick={onClose} style={btnPrimary}>Close</button>
        </div>
      </div>
    </Overlay>
  );
}

const Row = ({ k, v }) => (
  <tr style={{ borderTop: `1px solid ${C.bg}` }}>
    <td style={{ padding: "9px 0", color: C.muted, width: 160 }}>{k}</td>
    <td style={{ padding: "9px 0", color: C.ink, fontWeight: 600 }}>{v}</td>
  </tr>
);

// An editable quantity cell. Keeps a local draft while typing so the field can
// be cleared and retyped without snapping back to 1 on every keystroke; the
// value is committed on blur or Enter, and a blank or invalid entry reverts.
function QtyInput({ value, onCommit }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => { setDraft(String(value)); }, [value]);

  const commit = () => {
    const n = parseInt(draft, 10);
    if (!Number.isFinite(n) || n < 1) { setDraft(String(value)); return; }
    if (n !== value) onCommit(n);
  };

  return (
    <input
      type="number" min={1} value={draft}
      onChange={e => setDraft(e.target.value)}
      onBlur={commit}
      onFocus={e => e.target.select()}
      onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
      aria-label="Quantity"
      style={{ width: 58, padding: "5px 4px", textAlign: "center", fontSize: 13.5,
               color: C.ink, fontFamily: font, border: `1px solid ${C.border}`,
               borderRadius: 6, background: "#fff" }}
    />
  );
}

// ═════════════════════════════════════════════════════════════════════════════
//  SLOT CARD (a column in the flow)
// ═════════════════════════════════════════════════════════════════════════════
function SlotCard({ slot, picked, onOpen }) {
  const hasOptions = slot.options.length > 0;
  const filled = slot.multi ? (picked && picked.length > 0) : !!picked;

  let bodyIcon = "placement", title = "", sub = "";
  let bodyItem = null;   // the picked option, so its photo renders when present
  if (slot.multi) {
    const n = (picked || []).reduce((s, x) => s + (x.qty || 1), 0);
    bodyIcon = slot.options[0]?.icon || "sfp";
    // With one distinct part chosen, show its photo; with several, the count
    // reads better than a single arbitrary thumbnail.
    const distinct = picked || [];
    if (distinct.length === 1) bodyItem = slot.options.find(o => o.pn === distinct[0].pn) || null;
    title = filled ? `${n} item${n > 1 ? "s" : ""}` : (hasOptions ? "None selected" : "—");
    sub = slot.label;
  } else if (filled) {
    const opt = slot.options.find(o => o.pn === picked);
    bodyIcon = opt?.icon || "psu";
    bodyItem = opt || null;
    title = opt?.model || picked;
    sub = slot.label;
  } else {
    bodyIcon = slot.options[0]?.icon || "placement";
    title = hasOptions ? "Not selected" : "Included";
    sub = slot.label;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.faint, textTransform: "uppercase",
                    letterSpacing: 0.4, marginBottom: 8, height: 14 }}>{slot.label}</div>
      <div onClick={hasOptions ? onOpen : undefined}
           style={{ width: 160, minHeight: 150, background: "#fff", border: `1px solid ${filled ? C.amber : C.border}`,
                    borderRadius: 12, padding: 14, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center", gap: 6,
                    cursor: hasOptions ? "pointer" : "default",
                    boxShadow: filled ? "0 4px 14px rgba(217,119,6,0.12)" : "0 1px 3px rgba(11,29,58,0.06)" }}>
        {bodyItem
          ? <ProductImage item={bodyItem} size={52} />
          : (hasOptions || filled
              ? <Icon name={bodyIcon} size={52} />
              : <div style={{ opacity: 0.35 }}><Icon name={bodyIcon} size={44} /></div>)}
        <div style={{ fontWeight: 700, fontSize: 13, color: C.ink, textAlign: "center", lineHeight: 1.2 }}>
          {title}
        </div>
        {!hasOptions && slot.note && (
          <div style={{ fontSize: 10.5, color: C.muted, textAlign: "center", lineHeight: 1.3 }}>{slot.note}</div>
        )}
      </div>
      {hasOptions && (
        <button onClick={onOpen}
                style={{ marginTop: 8, background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8,
                         padding: "5px 12px", fontSize: 12, fontWeight: 600, color: C.navy2,
                         cursor: "pointer", fontFamily: font, display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span style={{ color: C.orange, fontWeight: 800, fontSize: 14 }}>+</span>
          {filled ? "Change" : slot.label}
        </button>
      )}
    </div>
  );
}

const Connector = () => (
  <div style={{ flex: "0 0 24px", height: 1, background: C.border, alignSelf: "center", marginTop: 22 }} />
);

// ═════════════════════════════════════════════════════════════════════════════
//  PREDICTIVE SEARCH (type-ahead) — for when you already know the equipment
// ═════════════════════════════════════════════════════════════════════════════
const CAT_LABEL = Object.fromEntries((CATEGORIES || []).map(c => [c.key, c.label]));

function highlightMatch(text, q) {
  const t = q.trim();
  if (!t) return text;
  const i = text.toLowerCase().indexOf(t.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark style={{ background: C.amberBg, color: C.orange, padding: 0, fontWeight: 700 }}>
        {text.slice(i, i + t.length)}
      </mark>
      {text.slice(i + t.length)}
    </>
  );
}

function QuickSearch({ onPick, current }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const scored = [];
    for (const d of DEVICES) {
      const model = d.model.toLowerCase();
      const pn = d.pn.toLowerCase();
      const desc = (d.desc || "").toLowerCase();
      let score = -1;
      if (pn.startsWith(t) || model.startsWith(t)) score = 0;
      else if (pn.includes(t) || model.includes(t)) score = 1;
      else if (desc.includes(t)) score = 2;
      if (score >= 0) scored.push({ d, score });
    }
    scored.sort((a, b) => a.score - b.score || a.d.model.localeCompare(b.d.model));
    return scored.slice(0, 8).map(s => s.d);
  }, [q]);

  const choose = (d) => { onPick(d); setQ(""); setOpen(false); setHi(0); };

  const onKey = (e) => {
    if (!open || !matches.length) {
      if (e.key === "ArrowDown" && matches.length) setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setHi(h => Math.min(h + 1, matches.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi(h => Math.max(h - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); choose(matches[hi]); }
    else if (e.key === "Escape") { setOpen(false); }
  };

  return (
    <div style={{ position: "relative", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#fff",
                    border: `1.5px solid ${open && matches.length ? C.navy : C.border}`, borderRadius: 10,
                    padding: "11px 14px", boxShadow: "0 1px 3px rgba(11,29,58,0.05)",
                    transition: "border-color 120ms" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
          <circle cx="11" cy="11" r="7" stroke={C.muted} strokeWidth="2" />
          <path d="M21 21l-4.3-4.3" stroke={C.muted} strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKey}
          placeholder="Know the model? Search by name or part number — e.g. ML624, GL5030X, GL9110C…"
          style={{ flex: 1, border: "none", outline: "none", fontSize: 14.5, color: C.ink,
                   fontFamily: font, background: "transparent" }}
        />
        {q && (
          <button onMouseDown={(e) => { e.preventDefault(); setQ(""); setOpen(false); }}
                  title="Clear"
                  style={{ background: "none", border: "none", cursor: "pointer", color: C.faint,
                           padding: 0, display: "inline-flex", flexShrink: 0 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      {open && matches.length > 0 && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 40,
                      background: "#fff", border: `1px solid ${C.border}`, borderRadius: 10,
                      boxShadow: "0 12px 30px rgba(11,29,58,0.16)", overflow: "hidden" }}>
          {matches.map((d, idx) => (
            <div key={d.pn}
                 onMouseDown={(e) => { e.preventDefault(); choose(d); }}
                 onMouseEnter={() => setHi(idx)}
                 style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                          cursor: "pointer", background: idx === hi ? C.amberBg : "#fff",
                          borderBottom: idx < matches.length - 1 ? `1px solid ${C.bg}` : "none" }}>
              <span style={{ flexShrink: 0 }}><ProductImage item={d} size={34} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: C.ink }}>{highlightMatch(d.model, q)}</div>
                <div style={{ fontSize: 12, color: C.muted, overflow: "hidden", textOverflow: "ellipsis",
                              whiteSpace: "nowrap" }}>{d.desc}</div>
              </div>
              <div style={{ flexShrink: 0, textAlign: "right" }}>
                <code style={{ fontSize: 12, color: C.navy2 }}>{highlightMatch(d.pn, q)}</code>
                {CAT_LABEL[d.cat] && (
                  <div style={{ fontSize: 10.5, color: C.faint, textTransform: "uppercase",
                                letterSpacing: 0.3, marginTop: 2 }}>{CAT_LABEL[d.cat]}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {open && q.trim() && matches.length === 0 && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 40,
                      background: "#fff", border: `1px solid ${C.border}`, borderRadius: 10,
                      boxShadow: "0 12px 30px rgba(11,29,58,0.16)", padding: "12px 14px",
                      fontSize: 13.5, color: C.muted }}>
          No device matches “{q.trim()}”. Try a family like ML600, GL5000 or GL9000 — or use{" "}
          <span style={{ color: C.orange, fontWeight: 600 }}>Choose</span> to browse by category.
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
//  BOM rows for one configured device
//  A quote can hold several devices, so the row-building logic lives here, out of
//  the component, and is reused for the in-progress device and for every device
//  already added to the quote. Each row is tagged with `itemId` (null = the
//  in-progress configuration) so a quantity edit or a removal in the combined
//  BOM is routed back to the right device's configuration.
// ═════════════════════════════════════════════════════════════════════════════

// A stable identity for a device + its accessory configuration, independent of
// quantity and of object key order. Two committed blocks with the same key are
// the same line item and are merged into one row with a combined quantity
// instead of appearing twice (Michal #8).
function configKey(device, sel = {}, singleQty = {}) {
  const norm = (obj) => {
    const out = {};
    for (const k of Object.keys(obj || {}).sort()) {
      const v = obj[k];
      out[k] = Array.isArray(v)
        ? v.map(x => [x.pn, x.qty]).sort((a, b) => (a[0] < b[0] ? -1 : 1))
        : v;
    }
    return out;
  };
  return JSON.stringify({ pn: device.pn, sel: norm(sel), sq: norm(singleQty) });
}
function rowsForConfig({ device, sel, deviceQty, singleQty }, itemId) {
  if (!device) return [];
  const slots = buildSlots(device, sel);
  const mk = (o, groupLabel, qty, slotKey) => {
    const unit = priceOf(o.pn);
    const full = descriptionOf(o.pn)
      || (o.spec ? `${o.model} — ${o.spec}` : `${o.model} — ${o.desc}`);
    return { name: `${o.model} — ${o.desc}`, descFull: full, model: o.model,
             pn: o.pn, datasheet: o.datasheet, groupLabel, qty, slotKey, icon: o.icon,
             itemId, unitPrice: unit, lineTotal: unit == null ? null : unit * qty };
  };
  const rows = [mk(device, "Device", deviceQty, "device")];
  for (const slot of slots) {
    const picked = sel[slot.key];
    if (!picked) continue;
    if (slot.multi) {
      for (const { pn, qty } of picked) {
        const o = slot.options.find(x => x.pn === pn);
        if (o) rows.push(mk(o, slot.label, qty, slot.key));
      }
    } else {
      const o = slot.options.find(x => x.pn === picked);
      if (o) rows.push(mk(o, slot.label, (singleQty || {})[slot.key] || 1, slot.key));
    }
  }
  return rows;
}

// Apply a new quantity to one row within a stored device configuration, routing
// to whichever store owns it (device count, a multi-select line, or a single
// pick). Returns a new config object.
function applyQtyToConfig(cfg, row, n) {
  if (row.slotKey === "device") return { ...cfg, deviceQty: n };
  const slot = buildSlots(cfg.device, cfg.sel).find(s => s.key === row.slotKey);
  if (!slot) return cfg;
  if (slot.multi)
    return { ...cfg, sel: { ...cfg.sel,
      [row.slotKey]: (cfg.sel[row.slotKey] || []).map(x => x.pn === row.pn ? { ...x, qty: n } : x) } };
  return { ...cfg, singleQty: { ...(cfg.singleQty || {}), [row.slotKey]: n } };
}

// Remove one row from a stored device configuration. Returns the new config, or
// null when the device row itself is removed (the whole block goes).
function removeRowFromConfig(cfg, row) {
  if (row.slotKey === "device") return null;
  const slot = buildSlots(cfg.device, cfg.sel).find(s => s.key === row.slotKey);
  if (!slot) return cfg;
  if (slot.multi)
    return { ...cfg, sel: { ...cfg.sel,
      [row.slotKey]: (cfg.sel[row.slotKey] || []).filter(x => x.pn !== row.pn) } };
  const ns = { ...cfg.sel }; delete ns[row.slotKey];
  return { ...cfg, sel: ns };
}

// ═════════════════════════════════════════════════════════════════════════════
//  ACCESS GATE
//  A light sign-in screen for the hosted tool. This is a STATIC site, so the
//  check runs in the visitor's browser — it is a deterrent (keeps casual and
//  unauthorised visitors out), NOT real security. The password is stored only as
//  a SHA-256 hash so the plaintext isn't in the source, and a successful sign-in
//  is remembered for the browser-tab session (sessionStorage). For true access
//  control, gate the site at the host (e.g. Cloudflare Access) instead.
// ═════════════════════════════════════════════════════════════════════════════
const AUTH_USER = "actelis";                                                          // case-insensitive
const AUTH_PW_SHA256 = "bac977ef6cc1329c716e0cd4a0b3b9b995987b950c3203c5406fe44e22bc0fde"; // "Actelis123"
const AUTH_KEY = "actelis_cfg_auth";
const AUTH_TOKEN = AUTH_PW_SHA256.slice(0, 16);

async function sha256hex(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function readAuthed() {
  try { return sessionStorage.getItem(AUTH_KEY) === AUTH_TOKEN; } catch { return false; }
}

function LoginGate({ onSuccess }) {
  const [user, setUser] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr("");
    try {
      const ok = user.trim().toLowerCase() === AUTH_USER && (await sha256hex(pw)) === AUTH_PW_SHA256;
      if (ok) {
        try { sessionStorage.setItem(AUTH_KEY, AUTH_TOKEN); } catch { /* private mode */ }
        onSuccess();
      } else {
        setErr("Incorrect username or password.");
      }
    } catch {
      setErr("Could not verify credentials in this browser.");
    } finally {
      setBusy(false);
    }
  };

  const field = {
    width: "100%", boxSizing: "border-box", padding: "11px 13px", fontSize: 14,
    fontFamily: font, color: C.ink, background: "#fff",
    border: `1px solid ${C.border}`, borderRadius: 9, outline: "none",
  };
  const label = { display: "block", fontSize: 12, fontWeight: 700, color: C.muted,
                  marginBottom: 6, letterSpacing: 0.2 };

  return (
    <div style={{ fontFamily: font, minHeight: "100vh", background: C.bg,
                  display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 380, background: "#fff",
            border: `1px solid ${C.border}`, borderRadius: 16, padding: "30px 28px",
            boxShadow: "0 10px 40px rgba(11,29,58,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 6 }}>
          <img src={LOGO} alt="Actelis" style={{ height: 26 }}
               onError={(e) => { e.target.style.display = "none"; }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: C.navy }}>Configurator</span>
        </div>
        <p style={{ margin: "0 0 22px", fontSize: 13, color: C.muted }}>
          Sign in to access the Actelis accessory configurator.
        </p>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="cfg-user" style={label}>Username</label>
          <input id="cfg-user" type="text" value={user} autoFocus autoComplete="username"
                 onChange={(e) => setUser(e.target.value)} style={field} />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label htmlFor="cfg-pw" style={label}>Password</label>
          <input id="cfg-pw" type="password" value={pw} autoComplete="current-password"
                 onChange={(e) => setPw(e.target.value)} style={field} />
        </div>

        {err && (
          <div style={{ fontSize: 12.5, color: "#B91C1C", marginBottom: 12 }}>{err}</div>
        )}

        <button type="submit" disabled={busy}
                style={{ ...btnPrimary, width: "100%", marginTop: 6,
                         opacity: busy ? 0.7 : 1, cursor: busy ? "default" : "pointer" }}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN APP
// ═════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [authed, setAuthed] = useState(readAuthed);
  const [device, setDevice] = useState(null);
  const [sel, setSel] = useState({});           // slotKey -> pn | [{pn,qty}]
  // Quantities are editable directly in the BOM. Multi-select rows keep their
  // qty inside `sel` so the picker and the BOM never disagree; the device row
  // and single-select rows need their own store, since those selections are
  // just a part number.
  const [deviceQty, setDeviceQty] = useState(1);
  const [singleQty, setSingleQty] = useState({});   // slotKey -> qty
  // Devices already committed to the quote. Each is a full configuration
  // snapshot { id, device, sel, deviceQty, singleQty }; the device being
  // configured at the top of the page is kept in the separate state above until
  // it is added here. This is what makes the BOM a multi-device quote.
  const [items, setItems] = useState([]);
  const nextIdRef = useRef(1);
  const region = REGION;
  const [project, setProject] = useState("");
  const [modal, setModal] = useState(null);      // "device" | slotKey | null
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const slots = useMemo(() => buildSlots(device, sel), [device, sel]);

  const pickDevice = (d) => {
    setDevice(d);
    setSel({});
    setDeviceQty(1);
    setSingleQty({});
    setModal(null);
  };
  const reset = () => {
    setDevice(null); setSel({}); setDeviceQty(1); setSingleQty({}); setModal(null);
  };

  const applySlot = (slotKey, value) => {
    setSel(s => ({ ...s, [slotKey]: value }));
    // A fresh pick starts at one; the old row's quantity shouldn't carry over
    // onto a different part.
    setSingleQty(q => ({ ...q, [slotKey]: 1 }));
    setModal(null);
  };

  const clamp = (qty) => Math.max(1, Math.min(9999, Math.round(qty) || 1));

  // Set the quantity of one BOM line, routing to the in-progress configuration
  // (itemId null) or to the committed device it belongs to.
  const setRowQty = (row, qty) => {
    const n = clamp(qty);
    if (row.itemId != null) {
      setItems(list => list.map(it => it.id === row.itemId ? applyQtyToConfig(it, row, n) : it));
      return;
    }
    if (row.slotKey === "device") { setDeviceQty(n); return; }
    const slot = slots.find(sl => sl.key === row.slotKey);
    if (!slot) return;
    if (slot.multi) {
      setSel(s => ({
        ...s,
        [row.slotKey]: (s[row.slotKey] || []).map(x => x.pn === row.pn ? { ...x, qty: n } : x),
      }));
    } else {
      setSingleQty(q => ({ ...q, [row.slotKey]: n }));
    }
  };

  // ── Build the Bill of Materials, grouped into one block per device ────────
  // Committed devices first (in the order added), then the one being configured.
  const committedBlocks = useMemo(
    () => items.map(it => {
      const rows = rowsForConfig(it, it.id);
      return { id: it.id, device: it.device, rows,
               subtotal: rows.reduce((s, r) => s + (r.lineTotal || 0), 0) };
    }),
    [items]);

  const currentRows = useMemo(
    () => rowsForConfig({ device, sel, deviceQty, singleQty }, null),
    [device, sel, deviceQty, singleQty]);

  const currentBlock = device
    ? { id: null, device, rows: currentRows, isCurrent: true,
        subtotal: currentRows.reduce((s, r) => s + (r.lineTotal || 0), 0) }
    : null;

  const blocks = currentBlock ? [...committedBlocks, currentBlock] : committedBlocks;
  const bom = blocks.flatMap(b => b.rows);

  // Total covers priced lines only; unpriced lines are reported separately so
  // the number is never quietly understated.
  const totals = useMemo(() => {
    let sum = 0, unpriced = 0;
    for (const r of bom) {
      if (r.lineTotal == null) unpriced++;
      else sum += r.lineTotal;
    }
    return { sum, unpriced };
  }, [bom]);

  const removeRow = (row) => {
    if (row.itemId != null) {
      setItems(list => list.flatMap(it => {
        if (it.id !== row.itemId) return [it];
        const next = removeRowFromConfig(it, row);
        return next ? [next] : [];   // removing the device row drops the block
      }));
      return;
    }
    if (row.slotKey === "device") { reset(); return; }
    setSel(s => {
      const slot = slots.find(sl => sl.key === row.slotKey);
      if (!slot) return s;
      if (slot.multi) return { ...s, [row.slotKey]: (s[row.slotKey] || []).filter(x => x.pn !== row.pn) };
      const n = { ...s }; delete n[row.slotKey]; return n;
    });
  };

  // Commit the device being configured to the quote, then clear the workspace
  // so the next device can be built. Nothing is lost — it moves into the BOM.
  const addToQuote = () => {
    if (!device) return;
    // Merge into an existing block with the identical device + configuration,
    // bumping its quantity, rather than adding a duplicate block (Michal #8).
    const key = configKey(device, sel, singleQty);
    const dup = items.find(it => configKey(it.device, it.sel, it.singleQty) === key);
    if (dup) {
      setItems(list => list.map(it =>
        it.id === dup.id ? { ...it, deviceQty: it.deviceQty + deviceQty } : it));
    } else {
      const id = nextIdRef.current++;
      setItems(list => [...list, { id, device, sel, deviceQty, singleQty }]);
    }
    reset();
    scrollTop();
  };

  const removeItem = (id) => setItems(list => list.filter(it => it.id !== id));

  // Pull a committed device back into the workspace to adjust its accessories.
  // Anything currently in progress is committed first so it isn't discarded.
  const editItem = (id) => {
    const it = items.find(x => x.id === id);
    if (!it) return;
    setItems(list => {
      let rest = list.filter(x => x.id !== id);
      if (device) rest = [...rest, { id: nextIdRef.current++, device, sel, deviceQty, singleQty }];
      return rest;
    });
    setDevice(it.device); setSel(it.sel); setDeviceQty(it.deviceQty); setSingleQty(it.singleQty || {});
    setModal(null);
    scrollTop();
  };

  const clearAll = () => { setItems([]); reset(); };

  const exportMeta = { device: device || items[0]?.device, rows: bom, region, projectLabel: project };
  const hasQuote = !!device || items.length > 0;

  const doPdf = useCallback(async () => {
    setBusy(true);
    try { await exportBomPdf(exportMeta); }
    catch (e) { alert("PDF export failed: " + e.message); }
    finally { setBusy(false); }
  }, [exportMeta]);

  const doExcel = useCallback(async () => {
    try { await exportBomExcel(exportMeta); }
    catch (e) { alert("Excel export failed: " + e.message); }
  }, [exportMeta]);

  const doCopy = useCallback(async () => {
    const ok = await copyBom(exportMeta);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800); }
  }, [exportMeta]);

  // Access gate — everything above runs so hook order stays stable; the sign-in
  // screen simply renders in place of the tool until the visitor is signed in.
  if (!authed) return <LoginGate onSuccess={() => setAuthed(true)} />;

  return (
    <div style={{ fontFamily: font, color: C.ink, background: C.bg, minHeight: "100vh" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: `1px solid ${C.border}`, padding: "14px 24px",
                       display: "flex", alignItems: "center", gap: 16 }}>
        <img src={LOGO} alt="Actelis" style={{ height: 30 }} />
        <div style={{ width: 1, height: 26, background: C.border }} />
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: C.navy }}>Configurator</h1>
        <span title={`Based on Actelis Price Tool ${TOOL_VERSION} · ${PRICE_LIST} price list`}
              style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.2, color: C.navy2,
                       background: C.bg, border: `1px solid ${C.border}`, borderRadius: 999,
                       padding: "2px 9px", whiteSpace: "nowrap" }}>
          {TOOL_VERSION}
        </span>
      </header>

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: "28px 20px 60px" }}>
        {/* Predictive search — jump straight to a device you already know */}
        <QuickSearch onPick={pickDevice} current={device} />

        {/* Flow controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: C.ink }}>
            {items.length > 0
              ? (device ? "Configure the next device" : "Add a device to the quote")
              : "Configuration"}
          </span>
          {items.length > 0 && (
            <span style={{ fontSize: 12, fontWeight: 700, color: C.navy2, background: C.bg,
                           border: `1px solid ${C.border}`, borderRadius: 999, padding: "2px 10px" }}>
              {items.length} device{items.length > 1 ? "s" : ""} in quote
            </span>
          )}
          {device && (
            <button onClick={reset} style={{ background: "none", border: "none", color: C.orange,
                     fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: font }}>Reset</button>
          )}
          {items.length > 0 && (
            <button onClick={clearAll} style={{ background: "none", border: "none", color: C.muted,
                     fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: font }}>Clear quote</button>
          )}
        </div>

        {/* ── The flow row ─────────────────────────────────────────────────── */}
        <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 14,
                      padding: "22px 20px", overflowX: "auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 4, minWidth: "min-content" }}>
            {/* Device card */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.faint, textTransform: "uppercase",
                            letterSpacing: 0.4, marginBottom: 8, height: 14 }}>Device</div>
              {/* Clicking the card inspects the product. It only opens the
                  picker when nothing is chosen yet, where the card IS the
                  call to action. Once a device is set, swapping it is the
                  button's job — an accidental click on the picture shouldn't
                  discard a configuration in progress. */}
              <div onClick={() => setModal(device ? "detail" : "device")}
                   title={device ? `View ${device.model}` : "Select a device"}
                   style={{ width: 168, minHeight: 150, background: "#fff",
                            border: `1px solid ${device ? C.amber : C.navy}`, borderRadius: 12, padding: 14,
                            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                            gap: 6, cursor: device ? "zoom-in" : "pointer",
                            boxShadow: device ? "0 4px 14px rgba(217,119,6,0.12)" : "0 2px 10px rgba(11,29,58,0.10)" }}>
                <ProductImage item={device} size={58} />
                <div style={{ fontWeight: 700, fontSize: 14, color: C.ink, textAlign: "center" }}>
                  {device ? device.model : "Select device"}
                </div>
                {device && <div style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>{device.desc}</div>}
              </div>
              <button onClick={() => setModal("device")}
                      style={{ marginTop: 8, background: device ? "#fff" : C.navy,
                               border: `1px solid ${device ? C.border : C.navy}`, borderRadius: 8,
                               padding: "5px 14px", fontSize: 12, fontWeight: 600,
                               color: device ? C.navy2 : "#fff", cursor: "pointer", fontFamily: font }}>
                {device ? "Change device" : "Choose"}
              </button>
              {device && (
                <div style={{ marginTop: 6 }}><DatasheetLink href={device.datasheet} /></div>
              )}
            </div>

            {/* Slots */}
            {device && slots.map(slot => (
              <React.Fragment key={slot.key}>
                <Connector />
                <SlotCard slot={slot} picked={sel[slot.key]} onOpen={() => setModal(slot.key)} />
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Add-to-quote: commit this device + its accessories and build another */}
        {device && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
            <button onClick={addToQuote} style={{ ...btnPrimary, display: "inline-flex",
                     alignItems: "center", gap: 8 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                <path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
              Add to quote &amp; configure another device
            </button>
          </div>
        )}

        {/* Empty state hint */}
        {!device && items.length === 0 && (
          <div style={{ textAlign: "center", color: C.muted, fontSize: 14, marginTop: 22 }}>
            Start by choosing a device. Compatible power, mounting, optics and cabling appear automatically.
          </div>
        )}
        {!device && items.length > 0 && (
          <div style={{ textAlign: "center", color: C.muted, fontSize: 14, marginTop: 22 }}>
            Choose another device to add to the quote, or export the bill of materials below.
          </div>
        )}

        {/* ── Bill of materials ────────────────────────────────────────────── */}
        {hasQuote && (
          <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 14,
                        marginTop: 26, padding: "22px 24px" }}>
            <h2 style={{ margin: "0 0 16px", fontSize: 17, fontWeight: 700, color: C.navy }}>Bill of materials</h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                <thead>
                  <tr style={{ textAlign: "left", color: C.muted, fontSize: 12,
                               borderBottom: `1px solid ${C.border}` }}>
                    <th style={{ padding: "8px 6px", fontWeight: 600 }}>Name</th>
                    <th style={{ padding: "8px 6px", fontWeight: 600 }}>Group</th>
                    <th style={{ padding: "8px 6px", fontWeight: 600, width: 60, textAlign: "center" }}>Qty</th>
                    <th style={{ padding: "8px 6px", fontWeight: 600, width: 110 }}>Part number</th>
                    <th style={{ padding: "8px 6px", fontWeight: 600, width: 90, textAlign: "right" }}>List price</th>
                    <th style={{ padding: "8px 6px", fontWeight: 600, width: 90, textAlign: "right" }}>Total</th>
                    <th style={{ padding: "8px 6px", width: 70 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map((b) => (
                    <React.Fragment key={b.id == null ? "current" : b.id}>
                      {/* Per-device sub-header: name, subtotal, and block actions */}
                      <tr style={{ background: b.isCurrent ? C.amberBg : "#F1F5F9" }}>
                        <td colSpan={2} style={{ padding: "9px 8px", fontWeight: 700, color: C.navy }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            {b.device.model}
                            {b.isCurrent && (
                              <span style={{ fontSize: 10.5, fontWeight: 700, color: C.amber,
                                             background: "#fff", border: `1px solid ${C.amber}`,
                                             borderRadius: 999, padding: "1px 8px" }}>configuring</span>
                            )}
                          </span>
                        </td>
                        <td />
                        <td style={{ padding: "9px 6px", textAlign: "right", fontSize: 11,
                                     color: C.muted, fontWeight: 600 }}>Subtotal</td>
                        <td />
                        <td style={{ padding: "9px 6px", textAlign: "right", fontWeight: 700, color: C.navy }}>
                          {fmtUsd(b.subtotal)}
                        </td>
                        <td style={{ padding: "9px 6px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "flex-end" }}>
                            {!b.isCurrent && (
                              <button onClick={() => editItem(b.id)} title="Edit this device"
                                      style={{ background: "none", border: "none", cursor: "pointer",
                                               color: C.navy2, fontSize: 12, fontWeight: 700, fontFamily: font,
                                               padding: 0 }}>Edit</button>
                            )}
                            <button onClick={() => b.isCurrent ? reset() : removeItem(b.id)}
                                    title={b.isCurrent ? "Discard this device" : "Remove this device from the quote"}
                                    style={{ background: "none", border: "none", cursor: "pointer", color: C.faint,
                                             padding: 0, display: "inline-flex" }}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7"
                                      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                      {b.rows.map((r, i) => (
                        <tr key={(b.id == null ? "c" : b.id) + "-" + r.pn + "-" + i}
                            style={{ borderBottom: `1px solid ${C.bg}` }}>
                          <td style={{ padding: "10px 6px 10px 18px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <span style={{ flexShrink: 0 }}><ProductImage item={r} size={26} /></span>
                              <span style={{ color: C.ink }}>{r.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: "10px 6px", color: C.muted }}>{r.groupLabel}</td>
                          <td style={{ padding: "10px 6px", textAlign: "center" }}>
                            <QtyInput value={r.qty} onCommit={n => setRowQty(r, n)} />
                          </td>
                          <td style={{ padding: "10px 6px" }}><code style={{ color: C.navy2 }}>{r.pn}</code></td>
                          <td style={{ padding: "10px 6px", textAlign: "right",
                                       color: r.unitPrice == null ? C.faint : C.ink }}>
                            {fmtUsd(r.unitPrice)}
                          </td>
                          <td style={{ padding: "10px 6px", textAlign: "right", fontWeight: 600,
                                       color: r.lineTotal == null ? C.faint : C.ink }}>
                            {fmtUsd(r.lineTotal)}
                          </td>
                          <td style={{ padding: "10px 6px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "flex-end" }}>
                              <DatasheetLink href={r.datasheet} small />
                              <button onClick={() => removeRow(r)} title="Remove line"
                                      style={{ background: "none", border: "none", cursor: "pointer", color: C.faint,
                                               padding: 0, display: "inline-flex" }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                  <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7"
                                        stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: `2px solid ${C.border}` }}>
                    <td colSpan={4} style={{ padding: "12px 6px", textAlign: "right",
                                             fontWeight: 700, color: C.navy }}>
                      Estimated list total
                    </td>
                    <td />
                    <td style={{ padding: "12px 6px", textAlign: "right", fontWeight: 700,
                                 fontSize: 15, color: C.navy }}>
                      {fmtUsd(totals.sum)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>

            <div style={{ marginTop: 10, fontSize: 11.5, color: C.muted, lineHeight: 1.5 }}>
              List prices in USD, excluding tax, freight and any regional adjustment — indicative only,
              not a quotation.
              {totals.unpriced > 0 && (
                <> {totals.unpriced} line{totals.unpriced > 1 ? "s are" : " is"} not on the price
                list and {totals.unpriced > 1 ? "are" : "is"} excluded from the total.</>
              )}
            </div>

            {/* Export row */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center",
                          marginTop: 22, paddingTop: 18, borderTop: `1px solid ${C.border}` }}>
              <button onClick={doPdf} disabled={busy} style={exportLink}>
                <ExpIcon /> {busy ? "Generating…" : "Download as PDF"}
              </button>
              <button onClick={doExcel} style={exportLink}><ExpIcon /> Export to Excel</button>
              <button onClick={doCopy} style={exportLink}>
                <ExpIcon /> {copied ? "Copied ✓" : "Copy to clipboard"}
              </button>
            </div>
          </div>
        )}

        {/* Region */}
        {hasQuote && (
          <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 14,
                        marginTop: 20, padding: "18px 24px", maxWidth: 460, marginLeft: "auto", marginRight: "auto" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 4 }}>Region</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 10px",
                          border: `1px solid ${C.border}`, borderRadius: 8, background: C.bg }}>
              <span style={{ fontSize: 14, color: C.ink, fontWeight: 600 }}>{REGION}</span>
            </div>
            <div style={{ fontSize: 11.5, color: C.muted, marginTop: 6 }}>
              Power supplies and cables are filtered to the NA catalog. EMEA/APAC parts
              are intentionally excluded.
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 4 }}>Project label (optional)</div>
              <input value={project} onChange={e => setProject(e.target.value)}
                     placeholder="e.g. City project — ITS Phase 2"
                     style={{ width: "100%", padding: "9px 10px", border: `1px solid ${C.border}`,
                              borderRadius: 8, fontSize: 14, color: C.ink, fontFamily: font }} />
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {modal === "device" && <DeviceModal onPick={pickDevice} onClose={() => setModal(null)} />}
      {modal === "detail" && (
        <DeviceDetail device={device}
                      onClose={() => setModal(null)}
                      onChange={() => setModal("device")} />
      )}
      {device && slots.map(slot => modal === slot.key && (
        <AccessoryModal key={slot.key} slot={slot} current={sel[slot.key]}
                        onApply={(v) => applySlot(slot.key, v)} onClose={() => setModal(null)} />
      ))}
    </div>
  );
}

// ─── Shared UI primitives ────────────────────────────────────────────────────
function Overlay({ children, onClose, width = 760 }) {
  return (
    <div onClick={onClose}
         style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(11,29,58,0.55)",
                  backdropFilter: "blur(2px)", display: "flex", alignItems: "center",
                  justifyContent: "center", padding: 16 }}>
      <div onClick={e => e.stopPropagation()}
           style={{ background: "#fff", borderRadius: 16, width: `min(${width}px, 96vw)`,
                    maxHeight: "88vh", display: "flex", flexDirection: "column", overflow: "hidden",
                    boxShadow: "0 24px 80px rgba(0,0,0,0.30)", fontFamily: font }}>
        {children}
      </div>
    </div>
  );
}
const CloseBtn = ({ onClose }) => (
  <button onClick={onClose} aria-label="Close"
          style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 4 }}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke={C.border} strokeWidth="1.6"/>
      <path d="m9 9 6 6M15 9l-6 6" stroke={C.muted} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  </button>
);
const Tab = ({ active, children, onClick }) => (
  <button onClick={onClick}
          style={{ padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer",
                   fontFamily: font, border: `1px solid ${active ? C.amber : C.border}`,
                   background: active ? C.amber : "#fff", color: active ? "#fff" : C.ink }}>
    {children}
  </button>
);
const optRow = (on) => ({
  display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", width: "100%",
  borderRadius: 10, cursor: "pointer", textAlign: "left", fontFamily: font, marginBottom: 4,
  border: `1.5px solid ${on ? C.amber : C.border}`, background: on ? C.amberBg : "#fff",
});
const btnPrimary = {
  padding: "9px 22px", borderRadius: 8, border: "none", background: C.orange, color: "#fff",
  fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: font,
  boxShadow: "0 2px 8px rgba(232,96,10,0.3)",
};
const btnGhost = {
  padding: "9px 18px", borderRadius: 8, border: `1px solid ${C.border}`, background: "#fff",
  color: C.navy2, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: font,
};
const exportLink = {
  display: "inline-flex", alignItems: "center", gap: 7, background: "none", border: "none",
  color: C.orange, fontSize: 13.5, fontWeight: 700, cursor: "pointer", fontFamily: font,
};
const ExpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" stroke={C.orange} strokeWidth="1.9"
          strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
