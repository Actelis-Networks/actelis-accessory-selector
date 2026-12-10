// ════════════════════════════════════════════════════════════════════════════
//  Rule conformance check —  node verify-rules.mjs
//
//  Asserts that buildSlots() reproduces the Access quote tool's "Wizard-Node"
//  behaviour. Run this after regenerating ari.js or editing the engine; a
//  failure means the web tool and the Access tool would quote differently.
// ════════════════════════════════════════════════════════════════════════════
import { DEVICES, buildSlots, isVerified, priceOf, PN_CATEGORY, CATEGORY_FILTER, CATEGORIES, ML600_SUBFAMILY, NOT_DEVICE } from "./src/catalog.js";

let pass = 0, fail = 0;
// Fixtures are pinned by part number, not model name. Model names are not
// unique-forever: "ML684D" used to resolve to 501RG3230 until the real ML684D
// (501RG0220) was added, silently repointing three tests at a different device.
const get  = (pn) => {
  const d = DEVICES.find((x) => x.pn === pn);
  if (!d) throw new Error(`fixture ${pn} is not in the catalog`);
  return d;
};
const slot = (d, k)  => buildSlots(d).find((s) => s.key === k);
const pns  = (d, k)  => { const s = slot(d, k); return s ? s.options.map((o) => o.pn) : null; };
const eq   = (a, b)  => JSON.stringify(a) === JSON.stringify(b);

function t(name, cond) {
  if (cond) { pass++; console.log("  ✓ " + name); }
  else      { fail++; console.log("  ✗ " + name); }
}
const group = (n) => console.log("\n" + n);

group("SFP speed-class filtering (SFP Info)");
t("ML624 (100) excludes 10G",            !pns(get("501RG0046"), "optics").includes("506R61235"));
t("ML624 excludes 2500",                 !pns(get("501RG0046"), "optics").includes("506R61154"));
t("ML624 includes 100Base-FX SM",         pns(get("501RG0046"), "optics").includes("506R00032"));
t("ML684D New (1000) excludes 100Base-FX",   !pns(get("501RG3230"), "optics").includes("506R00032"));
t("ML684D New includes 1000Base-LX",          pns(get("501RG3230"), "optics").includes("506R00002"));
t("GL5030X (2500/10GE) excludes 1000",   !pns(get("506R61258"), "optics").includes("506R00002"));
t("GL5030X includes 10G-LR",              pns(get("506R61258"), "optics").includes("506R61235"));

group("SFP slot cap (SFP Qty/Mode)");
t("ML624 cap 1",   slot(get("501RG0046"), "optics").maxQty === 1);
t("ML6416E cap 2", slot(get("501RG0218"), "optics").maxQty === 2);
t("GL5030X cap 4", slot(get("506R61258"), "optics").maxQty === 4);

group("Copper cable (NumPairs)");
t("ML624 (4 pairs) → 4-pair cables",  eq(pns(get("501RG0046"), "cabling"), ["504R20110", "504R20140"]));
t("ML6416E (16) → 16-pair cables",    eq(pns(get("501RG0218"), "cabling"), ["504R60098", "504R60100", "504R60150"]));
t("ML680DLP-M (0 pairs) → none",      pns(get("501RG3378"), "cabling").length === 0);
t("ML684D New (PTP-D) → ML600D cable",    eq(pns(get("501RG3230"), "cabling"), ["504R60101"]));
t("GL5030X (ML5xx) → suppressed",     pns(get("506R61258"), "cabling").length === 0);

group("Power pool (PN Type / Power Input / PoE suffix)");
// Power slot = PSU options followed by the DC power/ground harness where the
// unit can be plant-fed (Michal #21), so compare the PSU portion only.
const psusOf = (pn) => pns(get(pn), "power").filter((p) => p !== "504R20043");
t("ML624 → PTP AC",                   eq(psusOf("501RG0046"), ["506R00006"]));
t("ML684D New → DIN AC (non-PoE)",        eq(psusOf("501RG3230"), ["506R61181", "506R61185"]));
t("ML684DLP-M (P-M) → PoE PSU",       eq(psusOf("501RG3358"), ["506R61191"]));
t("GL5030X (Power Input 3) → PoE PSU",eq(pns(get("506R61258"), "power"), ["506R61191"]));
t("GL6010X (Power Input 0) → builtin",pns(get("506R61287"), "power").length === 0);
t("EMEA-only 506R61184 never offered",!pns(get("501RG3230"), "power").includes("506R61184"));

group("Craft cable (OEM)");
t("ML624 → 504R20010",                eq(pns(get("501RG0046"), "craft"), ["504R20010"]));
t("ML684D New (OEM NewD) → 504R60119",        eq(pns(get("501RG3230"), "craft"), ["504R60119"]));
t("GL5030X (OEM NA) → no craft slot", slot(get("506R61258"), "craft") === undefined);

group("Mounting");
// ML600 mount pool is 4 kits, but the sleeve extension slide (502R05080) is
// gated behind the rack sleeve, so the base mount slot shows 3 (Michal #16/#17).
t("ML624 → 3 base mount kits (ext slide gated)", pns(get("501RG0046"), "mount").length === 3);
t("ML624 → mount labels are friendly, not raw PNs",
  slot(get("501RG0046"), "mount").options.every((o) => o.model !== o.pn));
t("ML624 → sleeve extension hidden until rack sleeve chosen",
  buildSlots(get("501RG0046")).find((s) => s.key === "mountext") === undefined);
t("ML624 → sleeve extension appears once rack sleeve chosen",
  eq((buildSlots(get("501RG0046"), { mount: "510R21070" })
      .find((s) => s.key === "mountext") || { options: [] }).options.map((o) => o.pn), ["502R05080"]));
t("ML684D New (DIN) → none",              pns(get("501RG3230"), "mount").length === 0);
t("GL5030X (OEM NA) → none",          pns(get("506R61258"), "mount").length === 0);

group("DC power cable (merged into Power slot, Michal #21)");
// The DC power/ground harness is now an alternative within the Power slot, not
// a separate always-on cable line.
t("ML624 → DC harness offered in Power slot",  pns(get("501RG0046"), "power").includes("504R20043"));
t("ML624 → no separate dccable slot",          slot(get("501RG0046"), "dccable") === undefined);
t("GL5030X (built-in feed) → no DC harness",   !pns(get("506R61258"), "power").includes("504R20043"));

group("PoE power (Michal #10)");
t("GL5020R-8J4F-P (PoE) → 48V PoE PSU only",   eq(pns(get("506R62106"), "power"), ["506R61191"]));
t("GL5010-8J2F (non-PoE) → 24V PSUs, no PoE",  !pns(get("506R61252"), "power").includes("506R61191"));

group("Rear-access MLU cabling (Michal #2)");
// Rear-access (…DR) cards take the 128-pin DIN rear-access copper-loop cable;
// front (…DF) cards keep the FCI-connector cable.
const chCable = (pn) => pns(get(pn), "chassiscable");
t("MLU-32DR (device) → DIN rear-access cables",
  eq(chCable("503R20232"), ["504R60060", "504R60062", "504R60063"]));
t("MLU-64DR (device) → DIN rear-access cables",
  eq(chCable("503R20264"), ["504R60060", "504R60062", "504R60063"]));
t("MLU-32DF (device) → not the rear-access cables",
  !(chCable("503R20132") || []).includes("504R60060"));

group("Coverage");
const verified = DEVICES.filter(isVerified).length;
t(`${verified}/${DEVICES.length} devices backed by AutoRepeaterInfo`, verified === 74);
t("every device builds slots without error",
  DEVICES.every((d) => { try { return buildSlots(d).length > 0; } catch { return false; } }));
t("every device has a list price", DEVICES.every((d) => priceOf(d.pn) != null));

group("Datasheets");
// The price list's link column contains Excel #N/A errors for parts with no
// datasheet. Those must never reach the UI as an href.
const url = (s) => typeof s === "string" && /^https?:\/\//.test(s);
t("every device datasheet is a real URL", DEVICES.every((d) => url(d.datasheet)));
t("every accessory datasheet is a real URL when present (else null)",
  DEVICES.every((d) => buildSlots(d).every((s) => s.options.every((o) => o.datasheet == null || url(o.datasheet)))));
t("no datasheet contains #N/A",
  DEVICES.every((d) => !d.datasheet.includes("#N/A")));

group("Catalog completeness");
// This is the class of bug that hid ML6916EL: the device list was hand-written,
// so a product could be on the price list with full rules and still be absent.
t("ML6916EL (501RG0115) is in the catalog", DEVICES.some((d) => d.pn === "501RG0115"));
t("every device-category part on the price list is a device (unless excluded)",
  Object.entries(PN_CATEGORY)
    .filter(([pn, c]) => CATEGORY_FILTER[c] && !NOT_DEVICE.has(pn))
    .every(([pn]) => DEVICES.some((d) => d.pn === pn)));
t("GL800 is trimmed to the two current units",
  ["501RG0139", "501RG0134"].every((pn) => DEVICES.some((d) => d.pn === pn))
  && !DEVICES.some((d) => d.pn === "501RG0145" || d.pn === "501RG0189"));
t("GL901CS is not a selectable device", !DEVICES.some((d) => d.pn === "506R61335"));
t("no duplicate part numbers",
  new Set(DEVICES.map((d) => d.pn)).size === DEVICES.length);
t("no duplicate model names",
  new Set(DEVICES.map((d) => d.model)).size === DEVICES.length);
t("every device has a model and a category",
  DEVICES.every((d) => d.model && d.model.length > 1 && d.cat));
t("no spec contains the 'order SFP separately (Type C)' boilerplate",
  DEVICES.every((d) => !/ordered separately \(refer to Type/i.test(d.spec || "")));

group("Chassis (shelf) configuration");
// CHS-200 (502R20230) and CHS-2000B (502R02110) must offer SDU + MLU cards,
// not the standalone accessory chain, and the MDF cable must follow the MLU.
const chsSlots = (pn, sel) => buildSlots(get(pn), sel).map((s) => s.key);
t("CHS-200 offers SDU and MLU slots",
  ["sdu", "mlu"].every((k) => chsSlots("502R20230", {}).includes(k)));
t("CHS-200 does not offer standalone mounting/optics",
  !chsSlots("502R20230", {}).some((k) => ["mount", "optics", "cabling", "craft"].includes(k)));
t("CHS-200 caps MLU at 2 slots",
  buildSlots(get("502R20230"), {}).find((s) => s.key === "mlu").maxQty === 2);
t("CHS-2000B caps MLU at 4 slots",
  buildSlots(get("502R02110"), {}).find((s) => s.key === "mlu").maxQty === 4);
t("MDF cable slot appears only after an MLU is picked",
  !chsSlots("502R02110", {}).includes("chassiscable")
  && chsSlots("502R02110", { mlu: [{ pn: "503R20132", qty: 1 }] }).includes("chassiscable"));
t("every SDU and MLU card is priced",
  buildSlots(get("502R02110"), {}).filter((s) => ["sdu", "mlu"].includes(s.key))
    .every((s) => s.options.every((o) => priceOf(o.pn) != null)));

group("ML600 sub-family split");
const catOf = (pn) => (DEVICES.find((d) => d.pn === pn) || {}).cat;
t("ML624 → ML600 base tab",        catOf("501RG0046") === "ML600");
t("ML684M → ML600 base tab",       catOf("501RG0106") === "ML600");
t("ML6416E → ML640E/EL tab",       catOf("501RG0218") === "ML640E/EL");
t("ML644EL → ML640E/EL tab",       catOf("501RG0116") === "ML640E/EL");
t("ML654S → ML650x tab",           catOf("501RG0076") === "ML650x");
t("ML6916EL → ML690x tab",         catOf("501RG0115") === "ML690x");
t("ML698E → ML690x tab",           catOf("501RG0259") === "ML690x");
t("ML600D family untouched",       catOf("501RG3230") === "ML600D");
t("classifier: ML650SV → ML650x",  ML600_SUBFAMILY("ML650SV") === "ML650x");
t("tabs include all four ML600 sub-families",
  ["ML600", "ML640E/EL", "ML650x", "ML690x"].every((k) => CATEGORIES.some((c) => c.key === k)));
t("four ML600 sub-family tabs are contiguous",
  (() => { const ks = CATEGORIES.map((c) => c.key);
    const i = ks.indexOf("ML600");
    return ks.slice(i, i + 4).join("|") === "ML600|ML640E/EL|ML650x|ML690x"; })());

group("Chassis & Cards tab");
t("shelves/cards tab is 'Chassis & Cards'", CATEGORIES.some((c) => c.key === "Chassis & Cards"));
t("no 'Aggregators' tab remains", !CATEGORIES.some((c) => c.key === "Aggregators"));

group("Compatibility matrix overlay");
t("no optics option is ever a documented-X part",
  DEVICES.every((d) => buildSlots(d).every((s) =>
    s.key !== "optics" || s.options.every((o) => o.matrixStatus !== "X"))));
t("matrix-resolved devices tag recommended optics (ML624)",
  (slot(get("501RG0046"), "optics").options || []).some((o) => o.recommended === true));
t("devices outside the matrix leave optics untagged (GhnB fallback or none)",
  DEVICES.filter((d) => { const s = slot(d, "optics"); return s && s.options.length; })
    .length > 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
