// ════════════════════════════════════════════════════════════════════════════
//  Bill-of-materials exports — PDF (jsPDF), Excel (SheetJS via CDN), Clipboard.
//  Mirrors the styling conventions of the Actelis Price Tool.
// ════════════════════════════════════════════════════════════════════════════
import jsPDF from "jspdf";
import autoTableImport from "jspdf-autotable";
// jspdf-autotable's default export is the callable under Vite, but some bundlers
// wrap the CJS module so the callable lands on `.default`. Resolve both.
const autoTable = typeof autoTableImport === "function"
  ? autoTableImport
  : (autoTableImport && autoTableImport.default) || autoTableImport;

const NAVY   = [11, 29, 58];
const AMBER  = [217, 119, 6];
const MUTED  = [100, 100, 100];
const BORDER = [180, 180, 180];
const LOGO_URL = "https://actelis.com/wp-content/uploads/2021/10/a_logo-1.gif";

function today() {
  return new Date().toLocaleDateString("en-US",
    { year: "numeric", month: "long", day: "numeric" });
}

// Money formatting for exports. Unpriced lines render as an em dash rather than
// $0 so a missing price is never mistaken for a free item.
const usd = (n) =>
  n == null ? "—" : "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });

const sumOf = (rows) =>
  rows.reduce((s, r) => s + (r.lineTotal == null ? 0 : r.lineTotal), 0);

// Convert the (GIF) logo to PNG through a canvas so jsPDF can embed it.
async function logoPng() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || 300;
        c.height = img.naturalHeight || 90;
        c.getContext("2d").drawImage(img, 0, 0);
        resolve({ data: c.toDataURL("image/png"), w: c.width, h: c.height });
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = LOGO_URL;
  });
}

// ─── PDF ─────────────────────────────────────────────────────────────────────
// Mirrors the layout of the Actelis Price Tool's QuoteReport (Letter): logo +
// company block, a quotation/date info grid, "Site Name:" taken from the
// configurator's project label, then the parts table with full descriptions and
// the running totals.
export async function exportBomPdf({ device, rows, region, projectLabel, __capture }) {
  const doc = new jsPDF({ unit: "mm", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const L = 15, R = W - 15;
  let y = 16;

  // ── Header: logo left, company address right ──────────────────────────────
  const logo = await logoPng();
  if (logo) {
    const h = 14, w = (logo.w / logo.h) * h;
    doc.addImage(logo.data, "PNG", L, y, w, h);
  } else {
    doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(...NAVY);
    doc.text("ACTELIS", L, y + 9);
  }
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(40, 40, 40);
  const addr = ["Actelis", "710 Lakeway Drive, Ste 200", "Sunnyvale, CA 94085",
                "P: 1-866-638-4931"];
  let ay = y + 2;
  for (const line of addr) { doc.text(line, L + 62, ay); ay += 4.5; }

  y += 24;

  // ── Info grid: quotation / customer on the left, dates on the right ───────
  const today = new Date();
  const valid = new Date(today); valid.setDate(valid.getDate() + 90);
  const fmt = (d) => d.toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric" });
  const quoteNo = `AAS-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;

  const labelVal = (label, val, x, yy, labelW) => {
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(...NAVY);
    doc.text(label, x, yy);
    doc.setFont("helvetica", "normal").setTextColor(40, 40, 40);
    doc.text(String(val || ""), x + labelW, yy);
  };

  const gy = y;
  labelVal("Quotation #:", quoteNo, L, gy, 24);
  labelVal("Project:", projectLabel || "—", L, gy + 5.5, 24);
  labelVal("Date:", fmt(today), R - 60, gy, 30);
  labelVal("Quote Valid Until:", fmt(valid), R - 60, gy + 5.5, 30);
  labelVal("Payment Terms:", "Net 30 days", R - 60, gy + 11, 30);
  labelVal("Shipping Terms:", "FOB", R - 60, gy + 16.5, 30);

  y = gy + 24;
  doc.setDrawColor(...NAVY).setLineWidth(0.6).line(L, y, R, y);
  y += 7;

  // ── Site name (from the configurator's project label) ─────────────────────
  doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(...NAVY);
  doc.text("Site Name: ", L, y);
  const siteLabelW = doc.getTextWidth("Site Name: ");
  doc.setFont("helvetica", "normal").setTextColor(40, 40, 40);
  doc.text(projectLabel || "—", L + siteLabelW, y);
  y += 5;

  // ── Parts table ───────────────────────────────────────────────────────────
  // Description carries the full spec, as in the Actelis quote — not a terse name.
  autoTable(doc, {
    startY: y,
    head: [["Part Number", "Description", "Unit Price", "Qty", "Total Price"]],
    body: [
      ...rows.map((r) => [
        r.pn,
        r.descFull || r.name,
        usd(r.unitPrice),
        String(r.qty || 1),
        usd(r.lineTotal),
      ]),
      [
        { content: "Total Price Excluding Services/Warranty", colSpan: 4,
          styles: { halign: "right", fontStyle: "bold", textColor: NAVY, fontSize: 10 } },
        { content: usd(sumOf(rows)),
          styles: { halign: "right", fontStyle: "bold", textColor: NAVY, fontSize: 10 } },
      ],
    ],
    theme: "plain",
    styles: { font: "helvetica", fontSize: 8.5, cellPadding: { top: 2, bottom: 2, left: 2, right: 2 },
              textColor: [40, 40, 40], lineColor: BORDER, lineWidth: 0, valign: "top" },
    headStyles: { fillColor: [238, 240, 244], textColor: NAVY, fontStyle: "bold", fontSize: 9,
                  lineColor: NAVY, lineWidth: { bottom: 0.4 } },
    bodyStyles: { lineColor: [225, 228, 233], lineWidth: { bottom: 0.2 } },
    columnStyles: {
      0: { cellWidth: 26 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 24, halign: "right" },
      3: { cellWidth: 14, halign: "center" },
      4: { cellWidth: 26, halign: "right" },
    },
    margin: { left: L, right: 15 },
    didParseCell: (data) => {
      // The totals row: line above, no line below, roomier.
      if (data.row.index === rows.length) {
        data.cell.styles.lineWidth = { top: 0.4 };
        data.cell.styles.lineColor = NAVY;
        data.cell.styles.cellPadding = { top: 3, bottom: 3, left: 2, right: 2 };
      }
    },
  });

  let fy = doc.lastAutoTable.finalY + 6;
  const unpriced = rows.filter((r) => r.lineTotal == null).length;
  doc.setFont("helvetica", "italic").setFontSize(7.5).setTextColor(...MUTED);
  doc.text(
    "List prices in USD, excluding tax, freight and any regional adjustment. Indicative only — not a quotation. "
    + "Software and specialised accessories (e.g. CWDM, external powering) must be configured separately."
    + (unpriced ? ` ${unpriced} line(s) not on the price list are excluded from the total.` : ""),
    L, fy, { maxWidth: R - L }
  );

  // ── Footer ────────────────────────────────────────────────────────────────
  const H = doc.internal.pageSize.getHeight();
  doc.setDrawColor(...BORDER).setLineWidth(0.3).line(L, H - 14, R, H - 14);
  doc.setFont("helvetica", "normal").setFontSize(7).setTextColor(...MUTED);
  doc.text(today.toLocaleDateString("en-US",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }), L, H - 9);
  doc.text("All prices are in USD", W / 2, H - 9, { align: "center" });
  doc.text("Generated with the Actelis Accessory Selector", R, H - 9, { align: "right" });

  const safe = (projectLabel || device?.model || "quote").replace(/[^\w.-]+/g, "_");
  if (__capture) { __capture(doc); return; }   // test hook — skip the browser save
  doc.save(`Actelis_Quote_${safe}.pdf`);
}

// ─── Excel (SheetJS lazy-loaded from CDN, same as the price tool) ────────────
export async function exportBomExcel({ device, rows, region, projectLabel }) {
  if (!window.XLSX) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  const XL = window.XLSX;
  const wb = XL.utils.book_new();
  const unpriced = rows.filter(r => r.lineTotal == null).length;
  const aoa = [
    ["Actelis — Bill of Materials"],
    ["Site Name", projectLabel || ""],
    ["Region", region || ""],
    [],
    ["Part Number", "Description", "Unit Price (USD)", "Qty", "Total Price (USD)"],
    // Prices go in as real numbers (null when unpriced) so the sheet stays live.
    ...rows.map((r) => [r.pn, r.descFull || r.name,
                        r.unitPrice == null ? null : r.unitPrice,
                        r.qty || 1,
                        r.lineTotal == null ? null : r.lineTotal]),
    [],
    ["", "", "", "Total Price Excluding Services/Warranty", sumOf(rows)],
    [],
    ["List prices in USD, excluding tax, freight and any regional adjustment. Indicative only — not a quotation."],
    ...(unpriced ? [[`${unpriced} line(s) are not on the price list and are excluded from the total.`]] : []),
  ];
  const ws = XL.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 16 }, { wch: 72 }, { wch: 16 }, { wch: 6 }, { wch: 16 }];
  // Currency formatting on the price columns (C and E), data rows onward.
  const first = 6, last = 5 + rows.length;
  for (let R = first; R <= last + 2; R++) {
    for (const col of ["C", "E"]) {
      const cell = ws[`${col}${R}`];
      if (cell && typeof cell.v === "number") { cell.t = "n"; cell.z = '"$"#,##0.00'; }
    }
  }
  XL.utils.book_append_sheet(wb, ws, "BOM");
  const safe = (projectLabel || device?.model || "quote").replace(/[^\w.-]+/g, "_");
  XL.writeFile(wb, `Actelis_Quote_${safe}.xlsx`);
}

// ─── Clipboard (tab-separated, pastes cleanly into Excel/Sheets) ─────────────
export async function copyBom({ rows }) {
  const header = ["Name", "Group", "Qty", "Part number", "List price (USD)", "Total (USD)"].join("\t");
  const body = rows.map(r => [
    r.name, r.groupLabel, r.qty || 1, r.pn,
    r.unitPrice == null ? "" : r.unitPrice,
    r.lineTotal == null ? "" : r.lineTotal,
  ].join("\t")).join("\n");
  const total = ["", "", "", "Estimated list total", "", sumOf(rows)].join("\t");
  const text = `${header}\n${body}\n${total}`;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for restrictive iframe permission policies
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}
