// ════════════════════════════════════════════════════════════════════════════
//  ACTELIS ACCESSORY SELECTOR — Catalog & Compatibility Engine
// ════════════════════════════════════════════════════════════════════════════
//  This file is the single source of truth. To maintain the tool you normally
//  only edit the data tables below — the UI reacts automatically.
//
//  HOW COMPATIBILITY WORKS
//  Each DEVICE is tagged with a `family`, a `form` (form-factor) and an `iface`
//  block describing its interfaces. The buildSlots() engine at the bottom reads
//  those tags and returns the compatible Power / Mounting / Optics / Cabling
//  options. Add a device by copying an existing row and adjusting the tags —
//  no changes to App.jsx required.
//
//  DATASHEETS
//  Actelis datasheet PDFs live under actelis.com/wp-content/uploads/YYYY/MM/….
//  Where a verified deep link is known it is used; otherwise the link points to
//  the correct product-family page. To wire an exact PDF, paste its URL into the
//  device's `datasheet` field (or into DATASHEETS below).
// ════════════════════════════════════════════════════════════════════════════

import { POOL, attrsOf } from "./ari.js";
import { DEVICE_ROWS } from "./devices.js";
import { curateOptions, matrixAccessoriesFor } from "./compat.js";

// ─── Datasheet destinations (real, stable Actelis URLs) ──────────────────────
const DS_PRODUCTS = "https://actelis.com/actelis-products/products-technology/";
export const DATASHEETS = {
  GL800:     DS_PRODUCTS,
  ML600:     "https://actelis.com/actelis-products/ethernet-access-devices/ml600dx/",
  ML600D:    "https://actelis.com/actelis-products/ethernet-access-devices/ml600dx/",
  ML600DL:   "https://actelis.com/wp-content/uploads/2021/11/ML600DL_Data-Sheet-_w.pdf",
  GL5000:    "https://actelis.com/actelis-products/aggregation-switches/",
  GL6000:    "https://actelis.com/actelis-products/aggregation-switches/",
  GL7000:    "https://actelis.com/actelis-products/aggregation-switches/",
  GL900HE:   DS_PRODUCTS,
  GL900CPE:  DS_PRODUCTS,
  GL9000HE:  DS_PRODUCTS,
  GL9000CPE: DS_PRODUCTS,
  ML500:     "https://actelis.com/actelis-products/aggregation-switches/",
  CHASSIS:   DS_PRODUCTS,
  ACCESSORY: DS_PRODUCTS,
};
const ds = (fam) => DATASHEETS[fam] || DS_PRODUCTS;

// ════════════════════════════════════════════════════════════════════════════
//  LIST PRICES  (USD) — keyed by part number
//  Source: Actelis price list. Keeping prices in one PN-keyed map (rather than
//  on each catalog row) means a price refresh is a paste over this block only.
//  A PN with no entry here simply shows "—" in the BOM and is excluded from the
//  total, so an unpriced item never silently reads as $0.
// ════════════════════════════════════════════════════════════════════════════
export const PRICES = {
  "506R61241": 294.4,  // 10G BASE-LR SFP+ Module (40Km)
  "506R61242": 885,  // 10G BASE-LR SFP+ Module (70Km)
  "506R30060": 633,  // Fan Control Module for CHS-200 (FCM-200)
  "506R61253": 1406,  // GL5010-8J4F
  "506R61254": 1363,  // GL5010-10J2F
  "506R61265": 3163,  // GL5060X-16J4F-P
  "506R61267": 3578,  // GL5060XR-16J4F
  "506R61268": 4048,  // GL5060XR-16J4F-P
  "506R61270": 5808,  // GL5080XR-4J12F
  "506R61271": 4048,  // GL6010X-24J4F-P-DC
  "506R61272": 4278,  // GL6010X-24J4F-P-AC
  "506R61274": 5198,  // GL6010XR-24J4F-P-DC
  "506R61275": 5578,  // GL6010XR-24J4F-P-AC
  "506R61277": 4358,  // GL6020-16J12FC-DC
  "506R61278": 4611,  // GL6020-16J12FC-AC
  "506R61283": 3669,  // GL6030-24J4F-P-DC
  "506R61284": 3830,  // GL6030-24J4F-P-AC
  "506R61286": 3163,  // GL6010X-24J4F-DC
  "506R61287": 3393,  // GL6010X-24J4F-AC
  "506R61289": 4599,  // GL6040X-8J28F-DC (GL2140X-0828-DC - Old P/N 
  "506R61290": 4968,  // GL6040X-8J28F-AC
  "506R61292": 5532,  // GL6040XR-8J28F-DC
  "506R61293": 5900,  // GL6040XR-8J28F-AC
  "506R61263": 2461,  // GL5070X-8J12F (ML570D - Old P/N 506R62030)
  "506R61295": 3623,  // GL5070XR-8J12F
  "506R61245": 110,  // GL91
  "501S61247": 299,  // GL91T-RB
  "501RG0134": 4889,  // GL850L-16O
  "501RG0135": 4505,  // GL850L-16R
  "501RG0300": 2230,  // GL916-R
  "501RG0301": 1680,  // GL908-R
  "501RG0302": 1950,  // GL916
  "EMSL00111": 15000,  // EMS perpetual TL1 NB Interface License
  "501RG0303": 1380,  // GL908
  "501RG0139": 4399,  // GL830-16O
  "501RG0140": 3621,  // GL830-8O
  "501RG0142": 3946,  // GL850L-8R
  "501RG0143": 3830,  // GL830-16R
  "501RG0144": 3360,  // GL830-8R
  "501RG0146": 3329,  // GL820-4B
  "506R00013": 138,  // AC/DC power supply for GL800 (NA)
  "501RG0145": 2997,  // GL820-2B
  "501S20494": 1096,  // IP68 dome enclosure with 1 XR239SE repeater
  "501S20495": 2038,  // IP68 dome enclosure with 2 XR239SE repeaters
  "501S20496": 1650,  // IP65 enclosure with 1 XR239SE repeater
  "501S20502": 1743,  // IP65 enclosure with wall clip and 1 XR239SE 
  "506R62106": 3058,  // GL5020R-8J4F-P
  "506R62108": 5263,  // GL5080X-4J12F
  "506R00006D": 110,  // AC-DC power supply for ML684D-M (NA)
  "501RG0121": 920,  // ML622i with 24/48Vdc
  "501RG0122": 1449,  // ML624i with 24/48Vdc
  "501RG0151": 4299,  // GL820LP-4B
  "501RG0078": 3805,  // ML650SV
  "506R32110": 2178,  // IP65 Enclosure for ML650S/SV, -48VDC Fiber &
  "506R61311": 711,  // -48V / 600W Rectifier for ML2300
  "504R60105": 89,  // Rectifier Cable 110/220V to open-ended for M
  "502F60187A": 159,  // Metal 19” Shelf for rectifier installations 
  "EMSL40118": 15000,  // EMS perpetual REST NB Interface License for 
  "EMSL40119": 10000,  // Bundle of 5 additional EMS clients
  "501RG0016": 1317,  // ML622
  "501RG0046": 1978,  // ML624
  "501RG0067": 2652,  // ML638
  "501RG0076": 4311,  // ML654S
  "501RG0077": 5095,  // ML658S
  "501RG0106": 2243,  // ML684M
  "501RG0111": 7538,  // ML6916EN
  "501RG0115": 7665,  // ML6916EL
  "501RG0116": 4094,  // ML644EL
  "501RG0217": 3486,  // ML648E
  "501RG0218": 5285,  // ML6416E
  "501RG0232": 2640,  // ML684DTP
  "501RG0238": 7004,  // ML6916E (w/o SyncE)
  "501RG0253": 5814,  // ML698ES
  "501RG0254": 7533,  // ML6916ES
  "501RG0259": 4231,  // ML698E
  "501RG0530": 1058,  // ML530
  "501RG2097": 1449,  // XR239SE Repeater - No Rewiring
  "501RG2099": 1697,  // PFU-8 Rev D
  "501RG3230": 2243,  // ML684D (New)
  "501RG3231": 1096,  // ML680DF (New)
  "501RG3240": 1581,  // ML622D (New)
  "501RG3255": 2295,  // ML684D-M (12/24V)
  "501RG3355": 3215,  // ML684DL-M (12/24V)
  "501RG3358": 3438,  // ML684DLP-M
  "501RG3375": 2322,  // ML680DL-M (12/24V)
  "501RG3378": 1622,  // ML680DLP-M
  "501S20394": 3638,  // ML638 Rackmount kit
  "501S20435": 25902,  // ML2300 Bundle: CHS-2000B/19" + SDU-450 + MLU
  "501S20436": 23766,  // ML230 Bundle: CHS-200/19" + SDU-450 + MLU-64
  "501S20441": 23766,  // ML230 Bundle: CHS-200/19" + SDU-450 + MLU-64
  "501S20442": 20467,  // ML230 Bundle: CHS-200/19" + SDU-450 + MLU-32
  "501S20443": 20467,  // ML230 Bundle: CHS-200/19" + SDU-450 + MLU-32
  "501S20444": 25089,  // ML230 Bundle: CHS-200/19" + SDU-450G + MLU-6
  "501S20445": 21790,  // ML230 Bundle: CHS-200/19" + SDU-450G + MLU-3
  "501S20446": 21790,  // ML230 Bundle: CHS-200/19" + SDU-450G + MLU-3
  "501S20447": 25902,  // ML2300 Bundle: CHS-2000B/19" + SDU-450 + MLU
  "501S20448": 22603,  // ML2300 Bundle: CHS-2000B/19" + SDU-450 + MLU
  "501S20449": 22603,  // ML2300 Bundle: CHS-2000B/19" + SDU-450 + MLU
  "501S20450": 27224,  // ML2300 Bundle: CHS-2000B/19" + SDU-450G + ML
  "501S20451": 23925,  // ML2300 Bundle: CHS-2000B/19" + SDU-450G + ML
  "501S20452": 23925,  // ML2300 Bundle: CHS-2000B/19" + SDU-450G + ML
  "501S20455": 27224,  // ML2300 Bundle: CHS-2000B/19" + SDU-450G + ML
  "501S20456": 25089,  // ML230 Bundle: CHS-200/19" + SDU-450G + MLU-6
  "502R02110": 3433,  // Chassis 2000B Shelf, 19 inch (CHS-2000B/19)
  "502R05080": 296,  // ML600/ML740/ML530/GL800/GL900 Sleeve Extensi
  "502R20230": 2529,  // Chassis 200 Shelf
  "503R20132": 7274,  // MLU-32DF (Front Access Multi-Line Unit with 
  "503R20164": 10575,  // MLU-64DF (Front Access Multi-Line Unit with 
  "503R20232": 7274,  // MLU-32DR (Rear Access Multi-Line Unit with 3
  "503R20264": 10575,  // MLU-64DR (Rear Access Multi-Line Unit with 6
  "503R20270": 2300,  // Streaker card for ML2300 and ML230
  "503R60042": 11897,  // Service Dispatcher Unit (SDU-450)
  "503R60043": 13220,  // Service Dispatcher Unit (SDU-450G)
  "503RG3088": 863,  // ABA LP ER 2.0
  "503RG3104": 920,  // VBA 3.0
  "503RG3107": 966,  // VBA 3.0E
  "503RG3110": 805,  // ABA 3.0
  "503RG3111": 851,  // ABA 3.0E
  "503RG4080": 345,  // BBA Flash Tool
  "504R06012": 72,  // ML600-PFU MLP cable (8xRJ45->DB25) 0.3m
  "504R06017": 98,  // ML600-PFU MLP cable (8xRJ45->DB25) 3m
  "504R06055": 76,  // Chassis-PFU MGMT cable (DB9/F->RJ45) 3m
  "504R06060": 20,  // ML600 to PFU MGMT Cable (RJ45-RJ45) 0.3m/1ft
  "504R06065": 12,  // ML600 to PFU Alarm Cable 0.3m/1ft
  "504R20010": 25,  // Craft i/f cable, DB-9 con. both ends, (12ft/
  "504R20043": 41,  // PWR/GND Harness - 20ft/6m open ended, 48VDC 
  "504R20047": 97,  // PWR/GND Harness - 20ft/6m open ended, 48VDC 
  "504R20060": 232,  // Alarm Cable, 50ft/15m solid wire 24AWG, DB-1
  "504R20110": 46,  // DSL Quad Cable, 4xRJ-45 to open end, solid w
  "504R20120": 69,  // DSL Octal Cable, 8xRJ-45 to open end, solid 
  "504R20140": 173,  // DSL Quad Cable, 4xRJ-45 to open end, solid w
  "504R20160": 230,  // DSL Octal Cable, 8xRJ-45 to open end, solid 
  "504R20180": 317,  // DSL Octal cable, 8xRJ-45 to open end, solid 
  "504R24001": 196,  // Y-Cable: Champ-64 Plug to 2 X Champ-50 conne
  "504R24014": 76,  // PFU-8 to MDF Cable (DB-25 to 8-pairs Open En
  "504R24016": 159,  // PFU-8 to MDF Cable (DB-25 to 8-pairs Open En
  "504R24017": 115,  // PFU-8 to MDF Cable (DB-25 to 8-pairs Open En
  "504R60060": 269,  // Copper Loop 64-pairs DIN Connector, US Color
  "504R60062": 699,  // Copper Loop 64-pairs DIN Connector, US Color
  "504R60063": 942,  // Copper Loop 64-pairs DIN Connector, US Color
  "504R60064": 173,  // Y-Cable: DIN-128 Plug to 2 X Champ-64 connec
  "504R60088": 449,  // Copper Loop 64-pairs FCI Connector, US Color
  "504R60094": 26,  // ML620i DC Power Cable; 2.5m
  "504R60098": 92,  // DSL Octal Dual Port Cable, 8xRJ-45, open end
  "504R60099": 154,  // ML6x16-PFU MLP Cable (8xRJ45->2xDB25), 3m
  "504R60100": 253,  // DSL Octal Dual Port Cable, 8xRJ-45, open end
  "504R60101": 46,  // DSL dual port cable 2 X RJ45 to open end sol
  "504R60102": 23,  // DB9 to RJ45 RS232 adapter / cable
  "504R60106": 23,  // Mgmt/Serial Server adapter, 15cm, RS232/V.24
  "504R60107": 23,  // Serial Server cable 1.5m , RS-422/485, RJ45-
  "504R60108": 23,  // Mgmt/Serial Server adapter, 15cm, RS-232/V.2
  "504R60109": 23,  // Craft2 i/f cable, Mini-jack to DB9M, 1.5m
  "504R60110": 23,  // PFU MGMT cable for ML680Dx models
  "504R60119": 31,  // Serial Server cable 1.5m for new D series, R
  "504R60120": 12,  // Console port cable, RJ45 to DB9 , (12ft/3.6m
  "504R60150": 486,  // DSL Octal Dual Port Cable, 8xRJ-45, open end
  "506R00002": 68,  // 1000Base-LX SMF SFP module (10km)
  "506R00006": 110,  // AC-DC power supply for ML600/ML740/ML530 (NA
  "506R00006E": 110,  // AC-DC power supply for ML600/ML740/ML530 (EU
  "506R00008": 58,  // AC-DC power supply for GL900/old ML620i (501
  "506R00010": 58,  // AC-DC power supply for new ML620i (501RG012x
  "506R00012": 68,  // 1000Base-SX MMF SFP module (500m)
  "506R00022": 115,  // 100Base-FX MMF SFP module (2km)
  "506R00032": 68,  // 100Base-FX SMF SFP module (15km)
  "506R00042": 103,  // 1000Base-T SFP module
  "506R0116R": 1494,  // ML632R
  "506R0146R": 2642,  // ML634R
  "506R20230": 599,  // AC Power Feed Module (AC-PFM) for CHS-200
  "506R30070": 685,  // Fan Control Module for CHS-2000B/19(FCM-2000
  "506R32060": 1380,  // Enclosure w/X-pair, Pole/Wall mount
  "506R32070": 777,  // Enclosure, Local  DC powered , Pole/Wall mou
  "506R32100": 892,  // Enclosure, Local AC powered, Pole/Wall mount
  "506R51711": 482,  // CSFP Transceiver 1610nm, GbE, 80km
  "506R51712": 482,  // CSFP Transceiver, 1550nm GbE, 80km
  "506R51713": 482,  // CSFP Transceiver, 1570nm GbE, 80km
  "506R51715": 482,  // CSFP Transceiver, 1530nm GbE, 80km
  "506R51716": 482,  // CSFP Transceiver, 1510nm GbE, 80km
  "506R51750": 287,  // 1000Base-LX SMF SFP module (40Km)
  "506R61151": 1605,  // T3/E3 over Ethernet SFP - 100Base-FX
  "506R61154": 289,  // 2500Base-FX SMF SFP module (30Km)
  "506R61155": 127,  // 2500Base-FX MMF SFP Module (500m)
  "506R61158": 87,  // BiDi SM SFP Transceiver for FE port, 20Km, T
  "506R61159": 87,  // BiDi SM SFP Transceiver for FE port, 20Km, T
  "506R61162": 87,  // BiDi SM SFP Transceiver for GE port, 3Km, TX
  "506R61163": 87,  // BiDi SM SFP Transceiver for GE port, 3Km, TX
  "506R61164": 87,  // BiDi MM SFP Transceiver for FE port, 2Km, TX
  "506R61165": 87,  // BiDi MM SFP Transceiver for FE port, 2Km, TX
  "506R61169": 225,  // BiDi SM CWDM SFP Transceiver for GE port, 40
  "506R61170": 225,  // BiDi SM CWDM SFP Transceiver for GE port, 40
  "506R61171": 87,  // BiDi SM CWDM SFP Transceiver for GE port, 20
  "506R61172": 190,  // BiDi SM CWDM SFP Transceiver for GE port, 20
  "506R61181": 189,  // DIN Rail 110-220VAC-24VDC PSU for ML600Dx/ML
  "506R61185": 269,  // DIN Rail 110-220VAC-24VDC PSU for ML600Dx/ML
  "506R61186": 114,  // 100Base-FX SMF SFP module (10km) - hardened
  "506R61187": 114,  // 1000Base-LX SMF SFP module (10km) - hardened
  "506R61188": 344,  // 1000Base-LX SMF SFP module (40Km) - hardened
  "506R61191": 327,  // DIN Rail 110-220VAC-48VDC PSU for ML600Dx/ML
  "506R61205": 482,  // CSFP Transceiver, 1470nm GbE, 80km
  "506R61206": 482,  // CSFP Transceiver, 1490nm GbE, 80km
  "506R61207": 482,  // CSFP Transceiver, 1590nm GbE, 80km
  "506R61213": 164,  // 100/1000Base-T SFP
  "506R61235": 147,  // 10G BASE-LR SFP+ Module (10Km)
  "506R62006": 1932,  // ML540M AC
  "506R62011": 1691,  // ML5114D
  "506R62016": 1679,  // ML540M DC
  "508R00680": 97,  // Blank Panel Kit (4 blank panels)
  "510K00060": 23,  // Accessories Kit for ML600/ML700/ML530
  "510K14497": 1582,  // Kit for XR239SE- AD14 - Straight Rewiring - 
  "510K14597": 1582,  // Kit for XR239SE- AD14 - XConnect - Customer 
  "510K20099": 1799,  // Kit for PFU-8 Rev D to ML600
  "510K20230": 115,  // Accessories Kit for CHS-200
  "510K20270": 2530,  // Streaker card with probe for ML2300 and ML23
  "510K31032": 1231,  // Single slot StreamLine enclosure and ABA 3.0
  "510K31033": 1277,  // Single slot StreamLine enclosure and ABA 3.0
  "510K31034": 1346,  // Single slot StreamLine enclosure and VBA 3.0
  "510K31035": 1392,  // Single slot StreamLine enclosure and VBA 3.0
  "510K31036": 1507,  // Single slot StreamLine enclosure and VBA 3.0
  "510K31037": 1288,  // Single slot StreamLine enclosure and ABA 2.0
  "510K31220": 403,  // E2-EL - 2 Slot/4 port BBA Enclosure with Exp
  "510KG0064": 3751,  // ML648E kit
  "510KG0065": 5549,  // ML6416E kit
  "510KG6241": 2315,  // ML624 Kit
  "510KG6381": 3016,  // ML638 Kit
  "510R10955": 96,  // Wall Mount Kit for CHS-200, Flat faced
  "510R21070": 225,  // Rack Mount Sleeve Kit for two ML600/700/530/
  "510R21080": 52,  // Wall Mount Kit for ML530/ML600/ML700/GL800/G
  "510R50955": 98,  // Wall Mount Kit for ML530/ML600/ML700/GL800/G
  "550A00046": 173,  // Flash Card for SDU-450/G
  "550A00047": 173,  // Flash Card for SDU-440/G
  "EMSL00105": 87,  // EMS 3.X Node License for PTP Configuration
  "EMSL00106": 1093,  // EMS 3.X Node License for ML1300/ML2300 PTMP
  "EMSL00107": 403,  // EMS 3.X Node License for ML130/ML230/ML698(E
  "EMSL00109": 25000,  // EMS perpetual SNMP NB Interface License
  "EMSL00110": 4000,  // EMS perpetual Redundancy License per 100 NEs
  "EMSL00113": 200,  // EMS Annual SNMP NE Licenses - up to 10 Devic
  "EMSL00114": 1000,  // EMS Annual SNMP NE Licenses - up to 50 Devic
  "EMSL00115": 1800,  // EMS Annual SNMP NE Licenses - up to 100 Devi
  "EMSL00116": 9000,  // EMS Annual SNMP NE Licenses - up to 500 Devi
  "EMSL40111": 6000,  // EMS perpetual PM and statistics license per 
  "EMSL40112": 4000,  // EMS perpetual Topology View license per 100 
  "506R61329": 3508,  // GL7010-6J4F-P
  "506R61330": 3828,  // GL7020-6J4F-P
  "506R61331": 4359,  // GL7030-6J4F-P
  "506R61332": 3220,  // GL7006-4J2F-P
  "EMSL00142": 7000,  // Perpetual license for EMS alarm email notifi
  "EMSL00143": 20000,  // Perpetual license for EMS security package
  "506R61309": 2982,  // GL5060-16J4F-P
  "506R61334": 995,  // GL9110C
  "506R61335": 149,  // GL901CS
  "506R61336": 299,  // GL93C-W
  "506R61337": 134,  // GL93C
  "506R61342": 1699,  // GL9104C
  "501S61246": 120,  // GL91T
  "506R61365": 165,  // GL93C-P
  "EMSL00147": 50,  // MetaASSIST Basic EMS Right-to-Use beyond 100
  "506R61252": 1162,  // GL5010-8J2F - Extended leadtime – contact Ac
  "506R62107": 1369,  // GL5010-8J2F-P - Extended leadtime – contact 
  "506R61348": 690,  // GL5010K-5J1F-P - Extended leadtime – contact
  "506R61349": 919,  // GL5010K-8J2F-P - Extended leadtime – contact
  "506R61255": 1817,  // GL5020-8J4F-P - Extended leadtime – contact 
  "506R61256": 2897,  // GL5020X-8J4F-P - Extended leadtime – contact
  "506R61257": 2047,  // GL5030X-8J4F - Extended leadtime – contact A
  "506R61258": 2231,  // GL5030X-8J4F-P - Extended leadtime – contact
  "506R61262": 2599,  // GL5030X-8J4F-P2 - Extended leadtime – contac
  "506R61264": 2641,  // GL5060X-16J4F - Extended leadtime – contact 
  "506R61296": 1886,  // GL5010R-8J2F - Extended leadtime – contact A
  "506R61259": 2933,  // GL5030XR-8J4F - Extended leadtime – contact 
  "506R61306": 3715,  // GL5030XR-8J4F-P1 - Extended leadtime – conta
  "506R61280": 3025,  // GL6031-16J12FC-DC - Extended leadtime – cont
  "506R61281": 3393,  // GL6031-16J12FC-AC - Extended leadtime – cont
  "506R61354": 16.95,  // GL9-SPL4
  "506R61260": 3580,  // GL5030XR-8J4F-P - Extended leadtime – contac
  "506R61261": 2713,  // GL5030X-8J4F-P1 - Extended leadtime – contac
  "506R61353": 28.95,  // GL9-SPL8
  "506R61360": 63,  // GL9-DPX42
  "506R61350": 2645,  // GL6010KX-24J4F-P
  "506R61355": 9.3,  // GL9-SPL2
  "506R61359": 63,  // GL9-DPX85
  "506R61356": 63,  // GL9-DPX204
  "504R60127": 2.6,  // GL9-CBL30
  "504R60122": 4.5,  // GL9-CBL90
  "506R61358": 1,  // Coax Terminator 75Ω
  "506R61357": 5.7,  // USB 5V-to-12V Power Cable
  "506R61351": 372.6,  // 10G SFP+ Aggregation Switch
  "501RG0186": 4139,  // GL880LP-4B
  "501RG0188": 3800,  // GL880P-4B
  "501RG0189": 3600,  // GL880-4B
};

// Per-part datasheet PDFs, straight from the price list's link column.
// A part with no entry falls back to its product-family page (see ds()).
export const DATASHEET_URL = {
  "506R30060": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "506R61253": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33639/gl5010-data-sheet.pdf",
  "506R61254": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33639/gl5010-data-sheet.pdf",
  "506R61265": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33628/gl5060x-data-sheet.pdf",
  "506R61267": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33626/gl5060xr-data-sheet.pdf",
  "506R61268": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33626/gl5060xr-data-sheet.pdf",
  "506R61270": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33623/gl5080xr-data-sheet.pdf",
  "506R61271": "https://actelis.com/download/683/gigaline-gl6xxx-industrial-fiber-switches-rack-mounted/33637/gl6010x-data-sheet.pdf",
  "506R61272": "https://actelis.com/download/683/gigaline-gl6xxx-industrial-fiber-switches-rack-mounted/33637/gl6010x-data-sheet.pdf",
  "506R61274": "https://actelis.com/wp-content/uploads/2023/06/GL6010XR-Data-Sheet.pdf",
  "506R61275": "https://actelis.com/wp-content/uploads/2023/06/GL6010XR-Data-Sheet.pdf",
  "506R61283": "https://actelis.com/wp-content/uploads/2023/06/GL6030-Data-Sheet.pdf",
  "506R61284": "https://actelis.com/wp-content/uploads/2023/06/GL6030-Data-Sheet.pdf",
  "506R61286": "https://actelis.com/download/683/gigaline-gl6xxx-industrial-fiber-switches-rack-mounted/33637/gl6010x-data-sheet.pdf",
  "506R61287": "https://actelis.com/download/683/gigaline-gl6xxx-industrial-fiber-switches-rack-mounted/33637/gl6010x-data-sheet.pdf",
  "506R61289": "https://actelis.com/wp-content/uploads/2023/06/GL6040X-Data-Sheet.pdf",
  "506R61290": "https://actelis.com/wp-content/uploads/2023/06/GL6040X-Data-Sheet.pdf",
  "506R61292": "https://actelis.com/wp-content/uploads/2023/06/GL6040XR-Data-Sheet.pdf",
  "506R61293": "https://actelis.com/wp-content/uploads/2023/06/GL6040XR-Data-Sheet.pdf",
  "506R61263": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33631/gl5070x-data-sheet.pdf",
  "506R61295": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33630/gl5070xr-data-sheet.pdf",
  "506R61245": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "501S61247": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "501RG0134": "https://actelis.com/download/591/gigaline-gl8xx-gigabit-to-hard-to-reach-locations-fiber-g-fast-and-vdsl2/24841/gl800_-data-sheet-170221.pdf",
  "501RG0135": "https://actelis.com/download/591/gigaline-gl8xx-gigabit-to-hard-to-reach-locations-fiber-g-fast-and-vdsl2/24841/gl800_-data-sheet-170221.pdf",
  "501RG0300": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "501RG0301": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "501RG0302": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "501RG0303": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "501RG0139": "https://actelis.com/download/591/gigaline-gl8xx-gigabit-to-hard-to-reach-locations-fiber-g-fast-and-vdsl2/24841/gl800_-data-sheet-170221.pdf",
  "501RG0140": "https://actelis.com/download/591/gigaline-gl8xx-gigabit-to-hard-to-reach-locations-fiber-g-fast-and-vdsl2/24841/gl800_-data-sheet-170221.pdf",
  "501RG0143": "https://actelis.com/download/591/gigaline-gl8xx-gigabit-to-hard-to-reach-locations-fiber-g-fast-and-vdsl2/24841/gl800_-data-sheet-170221.pdf",
  "501RG0144": "https://actelis.com/download/591/gigaline-gl8xx-gigabit-to-hard-to-reach-locations-fiber-g-fast-and-vdsl2/24841/gl800_-data-sheet-170221.pdf",
  "506R62106": "https://actelis.com/wp-content/uploads/2023/06/GL5020-Data-Sheet.pdf",
  "506R62108": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33623/gl5080xr-data-sheet.pdf",
  "501RG0121": "https://actelis.com/download/630/access-devices-ml600xx/24837/ml620i-_-inc-ml621i-_1_2_4-data-sheet-010116.pdf",
  "501RG0122": "https://actelis.com/download/630/access-devices-ml600xx/24837/ml620i-_-inc-ml621i-_1_2_4-data-sheet-010116.pdf",
  "501RG0078": "https://actelis.com/wp-content/uploads/2025/09/ML650SV-Data-Sheet.pdf",
  "506R61311": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "504R60105": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "502F60187A": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "501RG0016": "https://actelis.com/download/630/access-devices-ml600xx/24958/ml620-data-sheet-its-022014_16_nl.pdf",
  "501RG0046": "https://actelis.com/download/630/access-devices-ml600xx/24958/ml620-data-sheet-its-022014_16_nl.pdf",
  "501RG0067": "https://actelis.com/download/630/access-devices-ml600xx/24960/ml630-data-sheet-0418.pdf",
  "501RG0076": "https://actelis.com/wp-content/uploads/2023/10/ML650S-Data-Sheet.pdf",
  "501RG0077": "https://actelis.com/wp-content/uploads/2023/10/ML650S-Data-Sheet.pdf",
  "501RG0106": "https://actelis.com/download/630/access-devices-ml600xx/24834/ml684m-data-sheet-its-updated-102020.pdf",
  "501RG0111": "https://actelis.com/download/632/aggregation-units-ml690x/24966/ml690en_-data-sheet-0220.pdf",
  "501RG0115": "https://actelis.com/download/632/aggregation-units-ml690x/24968/ml690el_16-data-sheet-0520.pdf",
  "501RG0116": "https://actelis.com/download/630/access-devices-ml600xx/24249/ml640e-data-sheet-092915.pdf",
  "501RG0217": "https://actelis.com/download/630/access-devices-ml600xx/24249/ml640e-data-sheet-092915.pdf",
  "501RG0218": "https://actelis.com/download/630/access-devices-ml600xx/24249/ml640e-data-sheet-092915.pdf",
  "501RG0232": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/24254/ml684dt_ml684dtp-data-sheet.pdf",
  "501RG0238": "https://actelis.com/download/632/aggregation-units-ml690x/24828/ml690e_data-sheet-022718.pdf",
  "501RG0253": "https://actelis.com/download/632/aggregation-units-ml690x/24826/ml690es_8_16-data-sheet-031417.pdf",
  "501RG0254": "https://actelis.com/download/632/aggregation-units-ml690x/24826/ml690es_8_16-data-sheet-031417.pdf",
  "501RG0259": "https://actelis.com/download/632/aggregation-units-ml690x/24828/ml690e_data-sheet-022718.pdf",
  "501RG0530": "https://actelis.com/download/621/access-device-ml500xx/24975/ml530-data-sheet-updated-070715.pdf",
  "501RG3231": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/24252/ml680df-data-sheet-single-and-dual-power-_032816.pdf",
  "501RG3240": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/24977/ml62xd_ml622d_ml624d-data-sheet_032816.pdf",
  "501RG3255": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/41978/ml600dx-m-high-density-industrial-iot-switch.pdf",
  "501RG3355": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/41978/ml600dx-m-high-density-industrial-iot-switch.pdf",
  "501RG3375": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/41978/ml600dx-m-high-density-industrial-iot-switch.pdf",
  "501RG3378": "https://actelis.com/download/322/metalight-ml600dx-industrial-din-rail-product-line/41978/ml600dx-m-high-density-industrial-iot-switch.pdf",
  "502R02110": "https://actelis.com/download/633/aggregation-units-ml2300x-ml2400x-ml230/24962/ml2300-data-sheet-022620.pdf",
  "502R20230": "https://actelis.com/download/633/aggregation-units-ml2300x-ml2400x-ml230/24964/ml230-data-sheet-0220.pdf",
  "503R20132": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "503R20164": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "503R20232": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "503R20264": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "503R20270": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "503R60042": "https://actelis.com/download/633/aggregation-units-ml2300x-ml2400x-ml230/24963/sdu-data-sheet-updated-031914_16_nl.pdf",
  "503R60043": "https://actelis.com/download/633/aggregation-units-ml2300x-ml2400x-ml230/24963/sdu-data-sheet-updated-031914_16_nl.pdf",
  "506R0116R": "https://actelis.com/wp-content/uploads/2023/09/ML630R-Data-Sheet.pdf",
  "506R0146R": "https://actelis.com/wp-content/uploads/2023/09/ML630R-Data-Sheet.pdf",
  "506R20230": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "506R30070": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "506R62006": "https://actelis.com/download/621/access-device-ml500xx/24976/ml540m_ml560m_200102.pdf",
  "506R62011": "https://actelis.com/download/631/metalight-ml500dx-industrial-din-rail/25110/ml510d_ml5114d_ml5114dp-data-sheet-0421-2.pdf",
  "506R62016": "https://actelis.com/download/621/access-device-ml500xx/24976/ml540m_ml560m_200102.pdf",
  "508R00680": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "510K20230": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "510K20270": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "510R10955": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "550A00046": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "550A00047": "https://actelis.com/portfolio/ethernet-aggregation-switch-portfolio/",
  "506R61329": "https://actelis.com/wp-content/uploads/2025/09/GL7000-Data-Sheet.pdf",
  "506R61330": "https://actelis.com/wp-content/uploads/2025/09/GL7000-Data-Sheet.pdf",
  "506R61331": "https://actelis.com/wp-content/uploads/2025/09/GL7000-Data-Sheet.pdf",
  "506R61332": "https://actelis.com/wp-content/uploads/2025/09/GL7000-Data-Sheet.pdf",
  "506R61309": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33628/gl5060x-data-sheet.pdf",
  "506R61334": "https://actelis.com/wp-content/uploads/2025/10/GL910C-Data-Sheet.pdf",
  "506R61335": "https://actelis.com/wp-content/uploads/2025/10/GL910C-Data-Sheet.pdf",
  "506R61336": "https://actelis.com/wp-content/uploads/2025/11/GL93C-W-Data-Sheet.pdf",
  "506R61337": "https://actelis.com/wp-content/uploads/2026/03/GL93C-Data-sheet.pdf",
  "506R61342": "https://actelis.com/wp-content/uploads/2026/03/GL9104C-data-sheet.pdf",
  "501S61246": "https://actelis.com/wp-content/uploads/2023/09/Actelis-GL900-In-Building-Fiber-Extension-Brochure_web.pdf",
  "506R61252": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33639/gl5010-data-sheet.pdf",
  "506R62107": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33639/gl5010-data-sheet.pdf",
  "506R61255": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33629/gl5020-data-sheet.pdf",
  "506R61256": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33629/gl5020-data-sheet.pdf",
  "506R61257": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33625/gl5030x-data-sheet.pdf",
  "506R61258": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33625/gl5030x-data-sheet.pdf",
  "506R61262": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33625/gl5030x-data-sheet.pdf",
  "506R61264": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33628/gl5060x-data-sheet.pdf",
  "506R61296": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33639/gl5010-data-sheet.pdf",
  "506R61259": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33624/gl5030xr-data-sheet.pdf",
  "506R61306": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33624/gl5030xr-data-sheet.pdf",
  "506R61280": "https://actelis.com/wp-content/uploads/2023/06/GL6031-Data-Sheet.pdf",
  "506R61281": "https://actelis.com/wp-content/uploads/2023/06/GL6031-Data-Sheet.pdf",
  "506R61260": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33624/gl5030xr-data-sheet.pdf",
  "506R61261": "https://actelis.com/download/684/gigaline-gl5xxx-industrial-fiber-switches-din-rail/33625/gl5030x-data-sheet.pdf",
};

// Full product descriptions from the price list (model + spec), used verbatim
// in the exported quote PDF so every line reads like the Actelis quote report.
export const DESCRIPTIONS = {
  "501RG0140": "GL830-8O; 6+4 ports Hybrid PTMP Ethernet aggregation unit, 8 pairs, 4x HSLs (G.FAST/VDSL35B/17A), 4x10/100/1000BaseT+2x1000/2500Base-FX, CE 2.0 advanced H-QoS, SyncE, ROHS-6 compliant.",
  "501RG0144": "GL830-8R; 6+4 ports Hybrid Remote Ethernet unit, 8 pairs, 4x HSLs (G.FAST/VDSL35B/17A), 4x10/100/1000BaseT+2x1000/2500Base-FX, CE 2.0 advanced H-QoS, SyncE, ROHS-6 compliant.",
  "501RG0139": "GL830-16O; 6+4 ports, Hybrid PTMP Ethernet aggregation unit, 16 pairs, 4x HSLs (G.FAST/VDSL35B/17A), 4x10/100/1000BaseT+2x1000/2500Base-FX, CE 2.0 advanced H-QoS, SyncE, ROHS-6 compliant.",
  "501RG0143": "GL830-16R; 6+4 ports, Hybrid Remote Ethernet unit, 16 pairs, 4x HSLs (G.FAST/VDSL35B/17A), 4x10/100/1000BaseT+2x1000/2500Base-FX, CE 2.0 advanced H-QoS, SyncE, ROHS-6 compliant.",
  "501RG0134": "GL850L-16O; 10+8 ports, Hybrid PTMP Ethernet aggregation unit, 16 pairs, 8x HSLs (G.FAST/VDSL35B/17A), 6x10/100/1000BaseT+2x100/1000Base-FX+2x1000/2500Base-FX, CE 2.0 advanced H-QoS, SyncE, Advanced MACsec 256 bit encryption, ROHS-6 compliant, SFP should be ordered s.",
  "501RG0135": "GL850L-16R; 10+8 ports, Hybrid Remote Ethernet unit, 16 pairs, 8x HSLs (G.FAST/VDSL35B/17A), 6x10/100/1000BaseT+2x100/1000Base-FX+2x1000/2500Base-FX, CE 2.0 advanced H-QoS, SyncE, Advanced MACsec 256 bit encryption, ROHS-6 compliant.",
  "506R61334": "GL9110C; PON Extender (G.hn wave 2) indoor switch unit serving up to 160 customers over Coax. Local power. 2x 10G PON or Active Eth uplink. GL901CS - G.hn over coax SFP – to be ordered separately, each can serve up to 16 customers.",
  "506R61342": "GL9104C; PON Extender (G.hn wave 2) indoor switch unit serving up to 64 customers over a single Coax or 4 coax ports. Local power. 2.5Gbps uplink (SFP or RJ-45).",
  "506R61335": "GL901CS; G.hn wave 2 coax SFP to be used with GL9110C.",
  "506R61337": "GL93C; G.hn over coax customer premise equipment. Offering 2xGE RJ45 port.",
  "506R61336": "GL93C-W; G.hn over coax with integrated WiFi 6 Access point/customer premise equipment. Offering 2xGE RJ45 port.",
  "501RG0302": "GL916; PON Extender (G.hn wave 2) Indoor unit serving up to 16 customers over twisted pair or Coax. Local power. 1/2.5G PON or Active Eth uplink. Order power supply 506R00008x per your region.",
  "501RG0300": "GL916-R; PON Extender (G.hn wave 2) indoor unit serving up to 16 customers over twisted pair or Coax. Local power and reverse power over twisted pairs. 1/2.5G PON or Active Eth uplink. Order power supply 506R00008x per your region.",
  "501RG0303": "GL908; PON Extender (G.hn wave 2) indoor unit serving up to 8 customers over twisted pair or Coax. Local power. 1/2.5G PON or Active Eth uplink. Order power supply 506R00008x per your region.",
  "501RG0301": "GL908-R; PON Extender (G.hn wave 2) indoor unit serving up to 8 customers over twisted pair or Coax. Local power and reverse power over twisted pairs. 1/2.5G PON or Active Eth uplink. Order power supply 506R00008x per your region.",
  "501RG0167": "GL904; PON Extender (G.hn wave 2) indoor unit serving up to 4 customers over twisted pair or Coax. Local power. 1/2.5G PON or Active Eth uplink. Order power supply 506R00008x per your region.",
  "501RG0168": "GL904-R; PON Extender (G.hn wave 2) indoor unit serving up to 4 customers over twisted pair or Coax. Local power and reverse power over twisted pairs. 1/2.5G PON or Active Eth uplink. Order power supply 506R00008x per your region.",
  "506R61245": "GL91; G.hn over twisted pair - Customer premises equipment. AC-DC power supply for the US.",
  "501S61246": "GL91T; G.hn over twisted pair or Coax converter - Customer premises equipment. AC-DC power supply for the US.",
  "501S61247": "GL91T-RB; G.hn over twisted pair converter - Customer premises equipment and a reverse power unit (Lea Networks). AC-DC power supply for the US.",
  "501RG0157": "GL92; G.hn over twisted pair - Customer premise equipment. GE RJ45 port.",
  "501RG0158": "GL92-R; G.hn over twisted pair - Customer premise equipment with support for reverse powering. GE RJ45 port.",
  "510KG0310": "GL900E-OR-4; Outdoor Enclosure for GL900 bundle with GL904-OR. GL900-E Pole/Wall mounted outdoor enclosure for GL900/GL900-R G.hn fiber extended product line. Offers 2.5/1Gbps uplink and serving up to 4 customers over G.hn with local (12V) or Reverse power feed over G.",
  "510KG0309": "GL900E-OR-8; Outdoor Enclosure for GL900 bundle with GL908-OR. GL900-E Pole/Wall mounted outdoor enclosure for GL900/GL900-R G.hn fiber extended product line. Offers 2.5/1Gbps uplink and serving up to 8 customers over G.hn with local (12V) or Reverse power feed over G.",
  "510KG0308": "GL900E-OR-16; Outdoor Enclosure for GL900 bundle with GL916-OR. GL900-E Pole/Wall mounted outdoor enclosure for GL900/GL900-R G.hn fiber extended product line. Offers 2.5/1Gbps uplink and serving up to 16 customers over G.hn with local (12V) or Reverse power feed over.",
  "501RG0016": "ML622; 4+1 port, Managed Hybrid Ethernet Switch, 2 pairs EFM-bonded G.SDHSL Ethernet Extender, 4x10/100BaseT, standard QoS, ROHS-6 compliant.",
  "501RG0121": "ML622i with 24/48Vdc; 4 port, Managed Ethernet Switch, Fanless CPE, 2 pairs EFM-bonded G.SDHSL Ethernet Extender, 4x10/100BaseT, standard QoS, ROHS-6 compliant, 24/48Vdc power input + power cable.",
  "501RG0046": "ML624; 4+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs EFM-bonded G.SDHSL Ethernet Extender, 4x10/100BaseT+1 SFP for 100Base-FX, standard QoS, ROHS-6 compliant.",
  "501RG0122": "ML624i with 24/48Vdc; 4 port, Managed Ethernet Switch, Fanless CPE, 4 pairs EFM-bonded G.SDHSL Ethernet Extender, 4x10/100BaseT, standard QoS, ROHS-6 compliant, 24/48Vdc power input + power cable.",
  "501RG0067": "ML638; 5+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 8 pairs EFM-bonded G.SDHSL Ethernet Extender, 4x10/100BaseT +1x100/1000BaseFX/LX/T, standard QoS, ROHS-6 compliant.",
  "501RG0218": "ML6416E; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 16 pairs EFM-bonded G.SDHSL Ethernet Extender,CE2.0, advanced H-QoS, 4x10/100/1000BaseT+2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0216": "ML644E; 6+1 port, Managed Ethernet Switch, 4 pairs EFM-bonded G.SDHSL Ethernet Extender, CE2.0, advanced H-QoS, 4x10/100/1000BaseT+2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0116": "ML644EL; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs EFM-bonded G.SDHSL Ethernet Extender, CE2.0, advanced H-QoS, Advanced MACsec encryption, 4x10/100/1000BaseT+2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0217": "ML648E; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 8 pairs EFM-bonded G.SDHSL Ethernet Extender, CE2.0, advanced H-QoS, 4x10/100/1000BaseT+2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0078": "ML650SV; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch CES and Clock distribution, 4x10/100BaseT+2x100/1000Base-FX + 4xE1/T1 (converted in PWE), SyncE, advanced QoS, ROHS-6 compliant.",
  "501RG0076": "ML654S; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs EFM-bonded G.SDHSL Ethernet Extender, CES + Clock distribution, 4x10/100BaseT+2x100/1000Base-FX + 4xE1/T1, SyncE, advanced QoS, ROHS-6 compliant.",
  "501RG0077": "ML658S; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 8 pairs EFM-bonded G.SDHSL Ethernet Extender, CES + Clock distribution, 4x10/100BaseT+2x100/1000Base-FX + 4xE1/T1, SyncE, advanced QoS, ROHS-6 compliant.",
  "501RG0477": "ML658S Advanced CLK; 6+1 port, Managed Hybrid Fiber/Copper Ethernet Switch, 8 pairs, 4x10/100BaseT+2x100/1000Base-FX + 4xE1/T1, PWE (CESoETH/SATOP/CESoPSN), Independent Differential retiming for E1, SyncE, advanced QoS, ROHS-6 compliant.",
  "501RG0106": "ML684M; 5+2 port, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2) Add-Drop EFM-bonded G.SHDSL Ethernet Extender, 4x10/100Base-T+1x100/1000Base-FX SFP, standard QoS, ROHS-6 compliant.",
  "501RG0238": "ML6916E (w/o SyncE); 6+4 ports, Compact Ethernet Aggregator,4xHSL,16 pairs EFM-bonded G.SDHSL Ethernet Extender,CE2.0, advanced H-QoS, 4x10/100/1000BaseT+ 2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0115": "ML6916EL; 6+4 ports, Compact Ethernet Aggregator, 4xHSL, 16 pairs EFM-bonded G.SDHSL Ethernet Extender, CE2.0, advanced H-QoS, Advanced MACsec encryption , 4x10/100/1000BaseT+ 2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0111": "ML6916EN; 6+16 ports, High Density Ethernet Aggregator,up to 16 HSL,16 pairs EFM-bonded G.SDHSL Ethernet Extender,CE2.0, 2x 10/100 baseT, 2x10/100/1000BaseT+ 2x100/1000Base-FX, SyncE, ROHS-6 compliant.",
  "501RG0254": "ML6916ES; 6+4 ports, Compact Ethernet Aggregator, SyncE CLK ,4xHSL,16 pairs,CE2.0, advanced H-QoS, 4x10/100/1000BaseT+ 2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0259": "ML698E; 6+4 ports, Compact Ethernet Aggregator, 4xHSL, 8 pairs EFM-bonded G.SDHSL Ethernet Extender, CE2.0, advanced H-QoS, 4x10/100/1000BaseT+ 2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0253": "ML698ES; 6+4 ports, Compact Ethernet Aggregator, SyncE CLK, 4xHSL, 8 pairs EFM-bonded G.SDHSL Ethernet Extender, CE2.0, advanced H-QoS, 4x10/100/1000BaseT+ 2x100/1000Base-FX, ROHS-6 compliant.",
  "501RG0240": "ML622D; 2+2 port, Managed Hybrid Copper Ethernet Switch, 2 pairs (1+1 or 1x2) Add-Drop EFM-bonded G.SDHSL Ethernet Extender, 2x10/100Base-T, standard QoS Ethernet Switch and Extender, DIN Rail, ROHS-6 compliant, Fanless, 24/48VDC Single power input.",
  "501RG3240": "ML622D (New); 2+2 port, Managed Hybrid Fiber/Copper Ethernet Switch, 2 pairs (1+1 or 1x2) Add-Drop EFM-bonded G.SDHSL Ethernet Extender, 2x10/100Base-T, standard QoS Ethernet Switch and Extender, DIN Rail, ROHS-6 compliant, Fanless, 24/48VDC, Dual power input.",
  "501RG0220": "ML684D; 6+2 ports, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2 or 1x4) EFM-bonded G.SHDSL Ethernet Extender, up to 60Mbps, up to 1Mbps@16kft, Ethernet Switch and Extender, 6x10/100Base-T+2x100/1000Base-FX SFP, DIN Rail, ROHS-6 compliant, Fanless, 24.",
  "501RG3230": "ML684D (New); 6+2 ports, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2 or 1x4) EFM-bonded G.SHDSL Ethernet Extender, up to 60Mbps, up to 1Mbps@16kft, Ethernet Switch and Extender, 6x10/100Base-T+2x1000Base-FX SFP, DIN Rail, ROHS-6 compliant, Fanless, 24/48V.",
  "501RG3255": "ML684D-M (12/24V); 6+2 ports, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2, 1+3 or 1x4) EFM-bonded G.SHDSL, Ethernet Extender, 6x10/100/1000Base-T+2x1000Base-FX SFP, DIN Rail, Fanless, bypass switch, 12/24VDC Dual power input.",
  "501RG3355": "ML684DL-M (12/24V); 6+2 ports, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2, 1+3 or 1x4) EFM-bonded G.SHDSL Ethernet Extender, 6x10/100/1000Base-T+2x100/1000Base-FX SFP, DIN Rail, Advanced MACSEC Encryption, Fanless, bypass switch, 12/24VDC Dual power input, SF.",
  "501RG3358": "ML684DLP-M; 6+2 ports, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2, 1+3 or 1x4) EFM-bonded G.SHDSL Ethernet Extender, 6x10/100/1000Base-T +2x100/1000Base-FX SFP, 2x PoE ports (up to 90W), DIN Rail, Advanced MACSEC Encryption, Fanless, bypass switch, 24.",
  "501RG0232": "ML684DTP; 6+2 ports, Managed Hybrid Fiber/Copper Ethernet Switch, 4 pairs (2+2 or 1x4) EFM-bonded G.SDHSL Ethernet Extender, 6x10/100Base-T+2x100/1000Base-FX SFP, Serial server, 2 Passive PoE ports, up to 120W Out, DIN Rail, ROHS-6 compliant, Fanless, 24/48VDC Dua.",
  "501RG0221": "ML680DF; 8 port, Managed Fiber Ethernet switch, 2x100/1000Base-FX SFP + 6x10/100Base-T, DIN Rail, ROHS-6 compliant, Fanless, 24/48VDC Single Power Input.",
  "501RG3231": "ML680DF (New); 8 port, Managed Fiber Ethernet switch, 6x10/100Base-T+2x1000Base-FX SFP, DIN Rail, Fanless, 24/48VDC Dual power input.",
  "501RG0236": "ML680DFTP; Managed Fiber Ethernet switch, 2x100/1000Base-FX SFP + 6x10/100Base-T, Serial server, 2 Passive PoE ports, up to 120W Out, DIN Rail, ROHS-6 compliant, Fanless, 24/48VDC Dual power input.",
  "501RG3275": "ML680D-M (12/24V); 8 port, Managed Fiber Ethernet switch, 6x10/100/1000Base-T+2x1000Base-FX SFP, DIN Rail, Fanless, 12/24VDC Dual power input.",
  "501RG3375": "ML680DL-M (12/24V); 10 port, Managed Fiber Ethernet switch, 8x10/100/1000Base-T+2x100/1000Base-FX SFP, DIN Rail, Advanced MACSEC Encryption, Fanless, 12/24VDC Dual power input.",
  "501RG3378": "ML680DLP-M; 10 port, Managed Fiber Ethernet switch, 8x10/100/1000Base-T+2x100/1000Base-FX SFP, 2x PoE ports (up to 90W), DIN Rail, Advanced MACSEC Encryption, Fanless, 24/48VDC Dual power input.",
  "506R00013E": "AC/DC power supply for GL800 (EU); 110/220VAC to 48VDC/65W, EU type power cord. 0 +40C operating range.",
  "506R00013": "AC/DC power supply for GL800 (NA); 110/220VAC to 48VDC/65W, North American type power cord. 0 +40C operating range. DOE6 compliant.",
  "506R00006D": "AC-DC power supply for ML684D-M (NA); 110/220VAC to 12VDC/15W (open ended) for ML684D-M (12/24V), North American type power cord. 0 +40C operating range. DOE6 compliant.",
  "506R00008": "AC-DC power supply for GL900/old ML620i (501RG016x) (US/EU); 110/220VAC to -12VDC/15W. Universal adapter containing 2 replaceable heads compatible with North American and European power sockets. 0 +40C operating range. DOE6 compliant.",
  "506R00006E": "AC-DC power supply for ML600/ML740/ML530 (EU); 110/220VAC to -48VDC/30W, EU type power cord. 0 +40C operating range.",
  "506R00006": "AC-DC power supply for ML600/ML740/ML530 (NA); 110/220VAC to -48VDC/30W, North American type power cord. 0 +40C operating range. DOE6 compliant.",
  "506R00010": "AC-DC power supply for new ML620i (501RG012x) (US/EU); 110/220VAC to -24VDC/15W. Universal adapter containing 2 replaceable heads compatible with North American and European power sockets. 0 +40C operating range. DOE6 compliant.",
  "506R61185": "DIN Rail 110-220VAC-24VDC PSU for ML600Dx/ML500Dx/GL5xxx + US Cables; DIN Rail 110-220VAC to -24VDC/40W Power Supply Unit (PSU) (P/N 506R61181) + US Cables.",
  "506R61181": "DIN Rail 110-220VAC-24VDC PSU for ML600Dx/ML500Dx/GL5xxx without PoE; DIN Rail 110-220VAC to -24VDC/40W Power Supply Unit (PSU) for ML500Dx, ML600Dx, ML600Dx-M, and GL5xxx without PoE, -40 +74C operating range.",
  "506R61191": "DIN Rail 110-220VAC-48VDC PSU for ML600Dx/ML500Dx/GL5xxx/GL7000 with PoE; DIN Rail 110-220VAC to -48VDC/240W Power Supply Unit (PSU) for ML500Dx, ML600Dx, ML600Dx-M, GL5xxx and GL7000 with PoE, -40 +74C operating range.",
  "506R32110": "IP65 Enclosure for ML650S/SV, -48VDC Fiber & T1 Enclosure.; Outdoor IP65 Enclosure for ML650SV/ML650S offering T1 over Fiber. -48Vdc external power feeding with lightning protection block. Prewired and tested. ML650S/SV should be ordered separately.",
  "502R05080": "ML600/ML740/ML530/GL800/GL900 Sleeve Extension Slide Kit Installation; Connects to an ML600/ML740/ML530 Rack mount kit (not supplied) for easy rear access (e.g. for traffic applications). Supports 2x ML500/ML600/ML700/GL900/GL800.",
  "510R21070": "Rack Mount Sleeve Kit for two ML600/700/530/GL800 units; Supports two ML530/ML600/ML700/PFU-8/GL800 units with height smaller then 1RU. Includes brackets for 19'', 23'' and ETSI rack installation.",
  "510R21080": "Wall Mount Kit for ML530/ML600/ML700/GL800/GL900; Supports 1x ML530/ML600/ML700/GL800/GL900 unit.",
  "510R50955": "Wall Mount Kit for ML530/ML600/ML700/GL800/GL900, Flat faced; Supports 1x ML530/ML600/ML700/GL800/GL900 unit.",
  "502R20230": "Chassis 200 Shelf; Chassis and accessories for ML230.",
  "502R02110": "Chassis 2000B Shelf, 19 inch (CHS-2000B/19); Supporting MLU-64Dx. Includes 19 inch chassis, modules & accessories.",
  "503R60042": "Service Dispatcher Unit (SDU-450); Supports ML230/ML2300, 2x 10/100/1000bT + 4xFE/GE uplinks, up to 4 MLU-32/MLU-64 and up to 128 links.",
  "503R60043": "Service Dispatcher Unit (SDU-450G); Supports ML230/ML2300, 2x 10/100/1000bT + 4xFE/GE + 4x GE/2.5GE uplinks, up to 4 MLU-32/MLU-64 and up to 128 links.",
  "503R60041": "Service Dispatcher Unit (SDU-455G); Supports ML230/ML2300, 2x 10/100/1000bT + 4x GE/2GE uplinks, up to 4 MLU-32/MLU-64 and up to 128 links. Includes TDM clock distribution - E1/T1, 2MHz, SyncE.",
  "503R20132": "MLU-32DF (Front Access Multi-Line Unit with 32 copper pairs, DRB Enabled); 32 pairs line card, Front access connection. Compatible with ML230 and ML2300.",
  "503R20232": "MLU-32DR (Rear Access Multi-Line Unit with 32 copper pairs, DRB Enabled); 32 pairs line card, Rear access connection. Compatible with ML230 and ML2300.",
  "503R20164": "MLU-64DF (Front Access Multi-Line Unit with 64 copper pairs, DRB Enabled); 64 pairs line card, Front access connection. Compatible with ML230 and ML2300. Note: Requires SDU-450 series.",
  "503R20264": "MLU-64DR (Rear Access Multi-Line Unit with 64 copper pairs, DRB Enabled); 64 pairs line card, Rear access connection. Compatible with CHS-200 and CHS-2000B. Note: Requires SDU-450 series.",
  "506R20230": "AC Power Feed Module (AC-PFM) for CHS-200; 110/220VAC Feed.",
  "510K20230": "Accessories Kit for CHS-200; Accessories Kit for CHS-200. If needed for spare - brackets, etc.",
  "506R30060": "Fan Control Module for CHS-200 (FCM-200); Order if needed as spare for CHS-200.",
  "510R10955": "Wall Mount Kit for CHS-200, Flat faced; Supports 1x CHS-200 unit.",
  "506R61311": "-48V / 600W Rectifier for ML2300",
  "508R00680": "Blank Panel Kit (4 blank panels); A kit of 4 blank panels to cover unused slots in the ML230/ML2300.",
  "506R30070": "Fan Control Module for CHS-2000B/19(FCM-2000B/19); Fan control module for Chassis-2000B/19\".",
  "550A00047": "Flash Card for SDU-440/G; Single compact flash for SDU-44x including F/W. Card Applicability: SDU-440/440G.SW applicability: 7.45.",
  "550A00046": "Flash Card for SDU-450/G; Single compact flash for SDU-45x including F/W. Card Applicability: SDU-450/450G /455G SW applicability: 7.45/ 8.2/8.23/8.3.",
  "502F60187A": "Metal 19” Shelf for rectifier installations for ML2300 rectifier; Required when ordering ML2300 rectifier (P/N 506R61311).",
  "504R60105": "Rectifier Cable 110/220V to open-ended for ML2300 rectifier; Required when ordering ML2300 rectifier (P/N 506R61311).",
  "503R20270": "Streaker card for ML2300 and ML230; To check wiring from the Actelis CHS backplane to the Distribution Frame. Indications are provide via LEDs. Supports 64 pairs. Applicable for: - CHS-2000 – Only 1-32 LEDs. LEDs 33-64 are not used. - CHS-2000B – 32 / 64 pairs can be checked - CHS-200.",
  "510K20270": "Streaker card with probe for ML2300 and ML230; To check wiring from the Actelis CHS backplane to the Distribution Frame. Indications are provide via LEDs. Includes protected -48V Test Probe w/ LED. Supports 64 pairs. Applicable for: - CHS-2000 – Only 1-32 LEDs. LEDs 33-64 are not used. - CHS-2000B.",
  "506R61254": "GL5010-10J2F; 12 Port Industrial Managed Ethernet Switch with 2xGE SFP Uplinks, 10x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61252": "GL5010-8J2F; 10 Port Industrial Managed Ethernet Switch with 2xGE SFP Uplinks, 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R62107": "GL5010-8J2F-P; 10 Port Industrial Managed PoE Ethernet Switch with 2xGE SFP Uplinks, 8x 10/100/1000 Base-T with 8x30W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61253": "GL5010-8J4F; 12 Port Industrial Managed Ethernet Switch with 4xGE SFP Uplinks, 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61255": "GL5020-8J4F-P; 12 Port Industrial Managed PoE Ethernet Switch with 4xGE SFP Uplinks, 8x 10/100/1000 Base-T with 4x30W and 2x90W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61256": "GL5020X-8J4F-P; 12 Port Industrial Managed PoE Ethernet Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T with 4x30W and 2x90W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61257": "GL5030X-8J4F; 12 Port Industrial Managed Ethernet Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61258": "GL5030X-8J4F-P; 12 Port Industrial Managed PoE Ethernet Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T with 8x30W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61261": "GL5030X-8J4F-P1; 12 Port Industrial Managed PoE Ethernet Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T with 4x30W and 2x60W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61262": "GL5030X-8J4F-P2; 12 Port Industrial Managed PoE Ethernet Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T with 4x60W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61309": "GL5060-16J4F-P; 20 Port Industrial Managed PoE Ethernet Switch with 4xGE SFP Uplinks, 16x 10/100/1000 Base-T with 16x30W (240W), DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61264": "GL5060X-16J4F; 20 Port Industrial Managed Ethernet Switch with 4x10GE SFP Uplinks, 16x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61265": "GL5060X-16J4F-P; 20 Port Industrial Managed PoE Ethernet Switch with 4x10GE SFP Uplinks, 16x 10/100/1000 Base-T with 16x30W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61263": "GL5070X-8J12F (ML570D - Old P/N 506R62030); 8+12 Port Industrial Managed Ethernet Switch with 10G Uplink , 4x1/10GE SFP+, 8x100/1000Base-FX SFP + 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R62108": "GL5080X-4J12F; 16 Port Industrial Managed Switch with 12x10GE SFP Uplinks, 4x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R62011": "ML5114D; 14 port Managed Fiber Ethernet switch, 4x100/1000Base-FX SFP + 10x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-58V DC, Dual power input, Power supply and.",
  "506R62012": "ML5114DP; 14 port Managed Fiber Ethernet switch, 4x100/1000Base-FX SFP + 10x 10/100/1000 Base-T, 240W PoE, DIN Rail, ROHS-6 compliant, Fanless, 12-58V DC, Dual power input, Power supply and.",
  "506R61296": "GL5010R-8J2F; 10 Port Industrial Managed L3 Switch with 2xGE SFP Uplinks, 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R62106": "GL5020R-8J4F-P; 12 Port Industrial Managed L3 PoE Ethernet Switch with 4xGE SFP Uplinks, 8x 10/100/1000 Base-T with 4x30W and 2x90W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61259": "GL5030XR-8J4F; 12 Port Industrial Managed L3 Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61260": "GL5030XR-8J4F-P; 12 Port Industrial Managed PoE L3 Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T with 8x30W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61306": "GL5030XR-8J4F-P1; 12 Port Industrial Managed PoE L3 PIM-SM Switch with 4x10GE SFP Uplinks, 8x 10/100/1000 Base-T with 8x30W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61267": "GL5060XR-16J4F; 20 Port Industrial Managed L3 Switch with 4x10GE SFP Uplinks, 16x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61268": "GL5060XR-16J4F-P; 20 Port Industrial Managed PoE L3 Switch with 4x10GE SFP Uplinks, 16x 10/100/1000 Base-T with 16x30W, DIN Rail, ROHS-6 compliant, Fanless, 48VDC, redundant dual inputs.",
  "506R61295": "GL5070XR-8J12F; 8+12 Port Industrial Managed L3 Switch with 10G Uplink , 4x1/10GE SFP+, 8x100/1000Base-FX SFP + 8x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61270": "GL5080XR-4J12F; 16 Port Industrial Managed L3 :PIM-SM Switch with 12x10GE SFP Uplinks, 4x 10/100/1000 Base-T, DIN Rail, ROHS-6 compliant, Fanless, 12-48VDC, redundant dual inputs.",
  "506R61286": "GL6010X-24J4F-DC; 28 port rack-mounted industrial Ethernet switch, 24x10/100/1000BT + 4x10GE SFP, Dual DC inputs.",
  "506R61287": "GL6010X-24J4F-AC; 28 port rack-mounted industrial Ethernet switch, 24x10/100/1000BT + 4x10GE SFP, Dual AC inputs.",
  "506R61271": "GL6010X-24J4F-P-DC; 28 port rack-mounted industrial PoE Ethernet switch, 24x10/100/1000BT with 24x30W + 4x10G SFP, Dual DC inputs.",
  "506R61272": "GL6010X-24J4F-P-AC; 28 port rack-mounted industrial PoE Ethernet switch, 24x10/100/1000BT with 24x30W + 4x10G SFP, Dual AC inputs.",
  "506R61277": "GL6020-16J12FC-DC; 28 port rack-mounted industrial IEC61850/IEEE1613 certified Ethernet switch, 16x10/100/1000BT 8xGE combo ports + 4xGE SFP, Dual DC inputs.",
  "506R61278": "GL6020-16J12FC-AC; 28 port rack-mounted industrial IEC61850/IEEE1613 certified Ethernet switch, 16x10/100/1000BT 8xGE combo ports + 4xGE SFP, Dual AC inputs.",
  "506R61283": "GL6030-24J4F-P-DC; 28 port rack-mounted industrial PoE Ethernet switch, 24x10/100/1000BT with 24x30W + 4xGE SFP, Dual DC inputs.",
  "506R61284": "GL6030-24J4F-P-AC; 28 port rack-mounted industrial PoE Ethernet switch, 24x10/100/1000BT with 24x30W + 4xGE SFP, Dual AC inputs.",
  "506R61280": "GL6031-16J12FC-DC; 28 port rack-mounted industrial Ethernet switch, 16x10/100/1000BT, 8xGE combo ports + 4xGE SFP, Dual DC inputs.",
  "506R61281": "GL6031-16J12FC-AC; 28 port rack-mounted industrial Ethernet switch, 16x10/100/1000BT, 8xGE combo ports + 4xGE SFP, Dual AC inputs.",
  "506R61289": "GL6040X-8J28F-DC (GL2140X-0828-DC - Old P/N 506R62100); 36 port rack-mounted industrial Ethernet switch, 8x10/100/1000BT, 24xGE SFP + 4x10GE SFP, Dual DC inputs.",
  "506R61290": "GL6040X-8J28F-AC; 36 port rack-mounted industrial Ethernet switch, 8x10/100/1000BT, 24xGE SFP + 4x10GE SFP, Dual AC inputs.",
  "501RG0530": "ML530; Fiber EAD, 4x10/100BaseT+2x100/1000Base-FX, standard QoS, ROHS-6 compliant.",
  "501RG0252": "ML540E; Fiber EAD, 4x10/100/1000BaseT+2x100/1000Base-FX, CE2.0, advanced QoS, ROHS-6 compliant,DC-input.",
  "506R62016": "ML540M DC; 10 port Managed Advaced CE2.0 Fiber Ethernet switch, 6x100/1000Base-FX SFP + 4x 10/100/1000 Base-T, ROHS-6 compliant, DC power.",
  "506R62006": "ML540M AC; 10 port Managed Advaced CE2.0 Fiber Ethernet switch, 6x100/1000Base-FX SFP + 4x 10/100/1000 Base-T, ROHS-6 compliant, AC power, AC power cable and.",
  "506R61274": "GL6010XR-24J4F-P-DC; 28 port rack-mounted industrial PoE L3 switch, 24x10/100/1000BT with 24x30W + 4x10G SFP, Dual DC inputs.",
  "506R61275": "GL6010XR-24J4F-P-AC; 28 port rack-mounted industrial PoE L3 switch, 24x10/100/1000BT with 24x30W + 4x10G SFP, Dual AC inputs.",
  "506R61292": "GL6040XR-8J28F-DC; 36 port rack-mounted industrial L3 PIM-SM switch, 8x10/100/1000BT, 24xGE SFP + 4x10GE SFP, Dual DC inputs.",
  "506R61293": "GL6040XR-8J28F-AC; 36 port rack-mounted industrial L3 PIM-SM switch, 8x10/100/1000BT, 24xGE SFP + 4x10GE SFP, Dual AC inputs.",
  "506R61332": "GL7006-4J2F-P; GL7000 in-pole industrial GE switch with 4 x GE RJ45 PoE+ (4x30W) ports, 2 x SFP 1Gbps ports. IP65.",
  "506R61329": "GL7010-6J4F-P; GL7000 in-pole industrial GE switch with 6 x GE RJ45 PoE++ ports (2x60W, 4x30W), 4 x SFP 1Gbps ports. IP65.",
  "506R61330": "GL7020-6J4F-P; GL7000 in-pole industrial GE switch with 6 x GE RJ45 PoE++ ports (2x60W, 4x30W), 4 x SFP 1Gbps ports, I/O controller, Built-In Dali-2 interface and PWM (Power Management). IP65.",
  "506R61331": "GL7030-6J4F-P; GL7000 in-pole industrial GE switch with 6 x GE RJ45 PoE++ ports (2x60W, 4x30W), 4 x SFP 1Gbps ports, I/O controller, Built-In Dali-2 interface and PWM (Power Management). IP68.",
  "506R0116R": "ML632R; L3 Switch, Fanless, bonding up to 2 pairs, 4 x10/100BaseT, standard QoS, ROHS-6 compliant, 12V input.",
  "506R0146R": "ML634R; L3 Switch, Fanless, bonding up to 4 pairs, 4 x10/100BaseT, standard QoS, ROHS-6 compliant, 12V input.",
  "506R00022": "100Base-FX MMF SFP module (2km); 125 Mbps, Multi Mode, 1310 nm, 2km, LC connector.",
  "506R61186": "100Base-FX SMF SFP module (10km) - hardened; 125 Mbps, Single Mode, 1310 nm, 10km, LC connector. Industrial temp.range -40+75.",
  "506R00032": "100Base-FX SMF SFP module (15km); 125 Mbps, Single Mode, 1310 nm, 15km, LC connector.",
  "506R61213": "100/1000Base-T SFP; 100/1000Mbps to be used only with ML640E/ML690Ex products.",
  "506R00012": "1000Base-SX MMF SFP module (500m); 1.25Gbps, Multi Mode, 850nm, 500m, LC connector.",
  "506R00002": "1000Base-LX SMF SFP module (10km); 1.25Gbps, Single Mode, 1310nm, 10 km, LC connector.",
  "506R61187": "1000Base-LX SMF SFP module (10km) - hardened; 1.25Gbps, Single Mode, 1310nm, 10 km, LC connector. Industrial temp.range -40+75.",
  "506R51750": "1000Base-LX SMF SFP module (40Km); Broadband Long Reach Optical Transceiver, up to 1.125Gbps, Single Mode, 1310 nm, 40 km, LC Connector.",
  "506R61188": "1000Base-LX SMF SFP module (40Km) - hardened; 1.25Gbps, Single Mode, 1310 nm, 40 km, LC Connector. Industrial temp.range -40+75.",
  "506R00042": "1000Base-T SFP module; Rate 1.25Gbps, 100m, RJ-45 connector.",
  "506R61155": "2500Base-FX MMF SFP Module (500m); 2.5 Gbps Multi Mode, 850nm 500m LC connector. To be used with 2500BaseFX ports.",
  "506R61154": "2500Base-FX SMF SFP module (30Km); 2.5 Gbps Single Mode, 1310nm 30Km LC connector. To be used with 2500BaseFX ports.",
  "506R61235": "10G BASE-LR SFP+ Module (10Km); 10 Gbps Single Mode, 1310nm 10Km LC connector. -40 to +85℃. To be used with 10GE ports.",
  "506R61241": "10G BASE-LR SFP+ Module (40Km); 10 Gbps Single Mode, 1310nm 40Km LC connector, -40 to +85C. To be used with 10GE ports.",
  "506R61242": "10G BASE-LR SFP+ Module (70Km); 10 Gbps Single Mode, 1310nm 70Km LC connector, -40 to +85C. To be used with 10GE ports.",
  "506R61164": "BiDi MM SFP Transceiver for FE port, 2Km, TX=1310nm/RX=1550nm; BiDi Pluggable SFP Transceiver, up to 155 Mb/s bi-directional data links (Suitable for FE SFP ports), 2km, LC Connector. Note: Requires P/N 506R61165 at other side of fiber link.",
  "506R61165": "BiDi MM SFP Transceiver for FE port, 2Km, TX=1550nm/RX=1310nm; BiDi Pluggable SFP Transceiver, up to 155 Mb/s bi-directional data links (Suitable for FE SFP ports), 2km, LC Connector. Note: Requires P/N 506R61164 at other side of fiber link.",
  "506R61158": "BiDi SM SFP Transceiver for FE port, 20Km, TX=1310nm/RX=1550nm; BiDi Pluggable SFP Transceiver, up to 155 Mb/s bi-directional data links (Suitable for FE SFP ports), 20km, LC Connector. Note: Requires P/N 506R61159 at other side of fiber link.",
  "506R61159": "BiDi SM SFP Transceiver for FE port, 20Km, TX=1550nm/RX=1310nm; BiDi Pluggable SFP Transceiver, up to 155 Mb/s bi-directional data links (Suitable for FE SFP ports), 20km, LC Connector. Note: Requires P/N 506R61158 at other side of fiber link.",
  "506R61162": "BiDi SM SFP Transceiver for GE port, 3Km, TX=1310nm/RX=1550nm; BiDi Pluggable SFP Transceiver, up to 1.25Gb/s bi-directional data links (Suitable for GE SFP ports), 3km, LC Connector. Note: Requires P/N 506R61163 at other side of fiber link.",
  "506R61163": "BiDi SM SFP Transceiver for GE port, 3Km, TX=1550nm/RX=1310nm; BiDi Pluggable SFP Transceiver, up to 1.25Gb/s bi-directional data links (Suitable for GE SFP ports), 3km, LC Connector. Note: Requires P/N 506R61162 at other side of fiber link.",
  "506R61171": "BiDi SM CWDM SFP Transceiver for GE port, 20Km, TX=1310nm/RX=1490nm; BiDi Pluggable SFP Transceiver, up to 1.25Gb/s bi-directional data links (Suitable for GE SFP ports), CWDM Compatible, 20km, LC Connector. Note: Requires P/N 506R61172 at other side of fiber link.",
  "506R61172": "BiDi SM CWDM SFP Transceiver for GE port, 20Km, TX=1490nm/RX=1310nm; BiDi Pluggable SFP Transceiver, up to 1.25Gb/s bi-directional data links (Suitable for GE SFP ports), CWDM Compatible, 20km, LC Connector. Note: Requires P/N 506R61171 at other side of fiber link.",
  "506R61169": "BiDi SM CWDM SFP Transceiver for GE port, 40Km, TX=1310nm/RX=1490nm; BiDi Pluggable SFP Transceiver, up to 1.25Gb/s bi-directional data links (Suitable for GE SFP ports), CWDM Compatible, 40km, LC Connector. Note: Requires P/N 506R61170 at other side of fiber link.",
  "506R61170": "BiDi SM CWDM SFP Transceiver for GE port, 40Km, TX=1490nm/RX=1310nm; BiDi Pluggable SFP Transceiver, up to 1.25Gb/s bi-directional data links (Suitable for GE SFP ports), CWDM Compatible, 40km, LC Connector. Note: Requires P/N 506R61169 at other side of fiber link.",
  "506R51711": "CSFP Transceiver 1610nm, GbE, 80km; CWDM Pluggable SFP Transceiver, 1610nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R61205": "CSFP Transceiver, 1470nm GbE, 80km; Pluggable SFP Transceiver, 1470nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R61206": "CSFP Transceiver, 1490nm GbE, 80km; Pluggable SFP Transceiver, 1490nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R51716": "CSFP Transceiver, 1510nm GbE, 80km; CWDM Pluggable SFP Transceiver, 1510nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R51715": "CSFP Transceiver, 1530nm GbE, 80km; CWDM Pluggable SFP Transceiver, 1530nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R51712": "CSFP Transceiver, 1550nm GbE, 80km; CWDM Pluggable SFP Transceiver, 1550nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R51713": "CSFP Transceiver, 1570nm GbE, 80km; CWDM Pluggable SFP Transceiver, 1570nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R61207": "CSFP Transceiver, 1590nm GbE, 80km; Pluggable SFP Transceiver, 1590nm, up to 1.25 Gb/s, 80km, LC Connector.",
  "506R61151": "T3/E3 over Ethernet SFP - 100Base-FX; T3/E3 over Ethernet SFP. Configurable for supporting E3/T3 and a number of encapsulation protocols.",
  "504R60060": "Copper Loop 64-pairs DIN Connector, US Color code,  25ft.; 128-pin-to-64-pairs Open Wire, STP, US color code, 26 AWG, 25 ft. Used for CHS-200/CHS-2000B Rear Access.",
  "504R60062": "Copper Loop 64-pairs DIN Connector, US Color code, 100ft.; 128-pin-to-64-pairs Open Wire, STP, US color code, 26 AWG, 100 ft. Used for CHS-200/CHS-2000B Rear Access.",
  "504R60063": "Copper Loop 64-pairs DIN Connector, US Color code, 150ft.; 128-pin-to-64-pairs Open Wire, STP, US color code, 26 AWG, 150 ft. Used for CHS-200/CHS-2000B Rear Access.",
  "504R60088": "Copper Loop 64-pairs FCI Connector, US Color code, 100ft.; 128-pin-to-64-pairs Open Wire, STP, US color code, 24 AWG, 100ft. Required for MLU-32DF and MLU-64DF.",
  "504R60101": "DSL dual port cable 2 X RJ45 to open end solid; DSL dual port cable 2 X RJ45 to open end solid; For connecting 4 pairs ML684D Industrial CPE DSL lines to a terminal block.",
  "504R20160": "DSL Octal Cable, 8xRJ-45 to open end, solid wires, 100ft/30m; For connecting 8 pairs ML600/ML700/GL900 DSL lines to a terminal block.",
  "504R20120": "DSL Octal Cable, 8xRJ-45 to open end, solid wires, 10ft/3m; For connecting 8 pairs ML600/ML700/GL900 DSL lines to a terminal block.",
  "504R20180": "DSL Octal cable, 8xRJ-45 to open end, solid wires, 150ft/50m; For connecting 8 pairs ML600/ML700/GL900 DSL lines to a terminal block.",
  "504R60100": "DSL Octal Dual Port Cable, 8xRJ-45, open end,US solid wire,100ft /30 meter; For connecting 16 pairs ML6x16/Ey or GL800x DSL lines to a terminal block.",
  "504R60098": "DSL Octal Dual Port Cable, 8xRJ-45, open end,US solid wire,10ft /3 meter; For connecting 16 pairs ML6x16/Ey or GL800x DSL lines to a terminal block.",
  "504R60150": "DSL Octal Dual Port Cable, 8xRJ-45, open end,US solid wire,150ft / 45 meter; For connecting 16 pairs ML6x16/Ey or GL800x DSL lines to a terminal block.",
  "504R20140": "DSL Quad Cable, 4xRJ-45 to open end, solid wires, 100ft/30m; For connecting 2 and 4 pairs ML600/ML700 DSL lines to a terminal block.",
  "504R20110": "DSL Quad Cable, 4xRJ-45 to open end, solid wires, 10ft/3m; For connecting 2 and 4 pairs ML600/ML700 DSL lines to a terminal block.",
  "504R06012": "ML600-PFU MLP cable (8xRJ45->DB25) 0.3m; External PFU-8 cable DB25 male - 8xRJ45 0.3m/1ft.",
  "504R06017": "ML600-PFU MLP cable (8xRJ45->DB25) 3m; External PFU-8 cable DB25 male - 8xRJ45 3m/10ft.",
  "504R60099": "ML6x16-PFU MLP Cable (8xRJ45->2xDB25), 3m; External PFU-8 cable for ML6416/ML6916x/ML2316 DB25 male - 8xRJ45 3m/10ft.",
  "504R24014": "PFU-8 to MDF Cable (DB-25 to 8-pairs Open End),  25ft.; DB25-to-8-pairs Open Wire, UTP, US color code, 24 AWG, 7.6m/25 ft.",
  "504R24015": "PFU-8 to MDF Cable (DB-25 to 8-pairs Open End),  50ft.; DB25-to-8-pairs Open Wire, UTP, US color code, 24 AWG, 15.2m/50 ft.",
  "504R24016": "PFU-8 to MDF Cable (DB-25 to 8-pairs Open End), 100ft.; DB25-to-8-pairs Open Wire, UTP, US color code, 24 AWG, 30.5m/100 ft.",
  "504R24017": "PFU-8 to MDF Cable (DB-25 to 8-pairs Open End), 150ft.; DB25-to-8-pairs Open Wire, UTP, US color code, 24 AWG, 45.7m/150 ft.",
  "504R24001": "Y-Cable: Champ-64 Plug to 2 X Champ-50 connectors; Used to connect ML2300 (MLU-32ER) to 50-pin telco cables.",
  "504R60064": "Y-Cable: DIN-128 Plug to 2 X Champ-64 connectors (11ft/3.3m); Used to connect CHS-2000B/CHS-200 chassis to 64-pin champ cables. Standard Telco pinout (Champ pinout: 1-33, 2-34, etc).",
  "504R60074": "Y-Cable: DIN-128 Plug to 2 X Champ-64 connectors (25ft/7.6m); Used to connect CHS-2300/CHS-200 chassis to 64-pin champ cables. Customized pinout (Champ pinout: 1-2, 3-4, etc).",
  "504R20060": "Alarm Cable, 50ft/15m solid wire 24AWG, DB-15 one end; Optional. Used for all chassis.",
  "504R06055": "Chassis-PFU MGMT cable (DB9/F->RJ45) 3m; ML130/ML230/ML2300 monitoring cable, RJ-45 to DB-9/Female, Length 3m/10ft.",
  "504R60120": "Console port cable, RJ45 to DB9 , (12ft/3.6m); Optional. Can be used with ML540/ML550/ML560M products with RJ45 console port (RS-232 protocol).",
  "504R20010": "Craft i/f cable, DB-9 con. both ends, (12ft/3.6m); Optional. Can be used with all non DIN-rail ML600/ML700 products.",
  "504R60109": "Craft2 i/f cable, Mini-jack to DB9M, 1.5m; Optional for ML684DT management , when Craft1 port is in use by Serial Server.Support RS-232 protocol.",
  "504R60102": "DB9 to RJ45 RS232 adapter / cable; For connecting to the industrial ML680D/ML684D RJ45 serial port.",
  "182K11030": "Edge Connector for XR-239 Repeater; Edge Connector 0150 inch centers Single Row.",
  "504R60106": "Mgmt/Serial Server adapter, 15cm, RS232/V.24 DTE-DCE, RJ45-DB9F; ML680Dx models PN 501RG0222, 501RG0232, 501RG0235 and 501RG0236 - cable for Craft i/f toward DCE device.",
  "504R60108": "Mgmt/Serial Server adapter, 15cm, RS-232/V.24, DTE-DTE (null modem), RJ45-DB9M; ML680Dx models PN 501RG0222, 501RG0232, 501RG0235 and 501RG0236 - cable for Craft i/f toward DTE device.",
  "504R06065": "ML600 to PFU Alarm Cable 0.3m/1ft; PFU alarm cable, ML to PFU-8/PFU-8E, Length 0.3m/1ft. Included in PFU kit. For Spares Only.",
  "504R06060": "ML600 to PFU MGMT Cable (RJ45-RJ45) 0.3m/1ft; Note that this cable is included in the PFU kits. For spares only.",
  "504R60052": "ML650S E1/T1-Clock splitter cable (0.5m/1.6ft); Required when both E1/T1 and clock are used on the same ML650S port.",
  "504R60110": "PFU MGMT cable for ML680Dx models; Cable for PFU-8* management via ML680Dx models, not suitable for PN=501RG020/21.",
  "504R60107": "Serial Server cable 1.5m , RS-422/485, RJ45-DB9M; ML680Dx models PN 501RG0222, 501RG0232, 501RG0235 and 501RG0236 - cable for Craft i/f toward DCE device.",
  "504R60119": "Serial Server cable 1.5m for new D series, RS-422/485, RJ45-DB9F; ML680Dx models PN 501RG3xxx - cable for Craft i/f toward DTE device.",
  "504R60094": "ML620i DC Power Cable; 2.5m; Power cable for ML620i DC Power; Using a special lockable connector for connecting to the ML620i.",
  "504R20047": "PWR/GND Harness - 20ft/6m open ended, 48VDC 14AWG, Gnd 10AWG; Power harness for DC power. Recommended for ML230/ML2300.",
  "504R20043": "PWR/GND Harness - 20ft/6m open ended, 48VDC 18AWG, Gnd 14AWG; Power harness for DC power. Recommended for ML500/ML600/ML700.",
};

// The full quote-ready description for a part, or null if not on the price list.
export const descriptionOf = (pn) => DESCRIPTIONS[pn] || null;

// The datasheet for a part: its own PDF if the price list names one.
export const datasheetOf = (pn) => DATASHEET_URL[pn] || null;

// List price for a part number, or null when not on the price list.
export const priceOf = (pn) => (pn && PRICES[pn] != null ? PRICES[pn] : null);

export const fmtUsd = (n) =>
  n == null ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

// ─── Device categories (drive the left-hand filter tabs, AXIS-style) ─────────
// ════════════════════════════════════════════════════════════════════════════
//  DEVICE FILTERS
//
//  The "Select device" tabs come straight from the price list's own category
//  column, renamed via the mapping Actelis supplied. Editing CATEGORY_FILTER is
//  the only thing needed to rename or regroup a tab; PN_CATEGORY is generated
//  from the price list so a newly added SKU lands in the right tab on its own.
// ════════════════════════════════════════════════════════════════════════════

// price-list category  →  filter tab label
export const CATEGORY_FILTER = {
  "A1.1 GL800 Solutions":            "GL800",
  // v3.25 moved the GL9000/GL900 head-end & CPE lines from A1.x into a B1.x block
  // and added GL900 Enclosures & Bundles (grouped with the GL900 head-end tab).
  "B1.2 GL9000 Headend Solutions":   "GL9000 Headend",
  "B1.3 GL9000 CPEs":                "GL9000 CPEs",
  "B1.4 GL900 Headend Solutions":    "GL900 Headend",
  "B1.5 GL900 CPEs":                 "GL900 CPEs",
  "B1.6 GL900 Enclosures & Bundles": "GL900 Headend",
  "A2. ML600 Family":                "ML600",
  "A2.1 ML600D Family":              "ML600D",
  // A4.x is the shelf family: the shelves plus the cards that populate them.
  "A4.1 Shelves":                    "Chassis & Cards",
  "A4.2 SDU (Service Dispatch Units)": "Chassis & Cards",
  "A4.3 MLU (Multiport Line Units)": "Chassis & Cards",
  "A5.1 Fiber DIN Rail L2 Switches": "Fiber DIN Rail L2 Switches",
  "A5.2 Fiber DIN Rail L3 Switches": "Fiber DIN Rail L3 Switches",
  "A5.3 Fiber Rackmount L2 Switches":"Fiber Rackmount L2 Switches",
  "A5.4 Fiber Rackmount L3 Switches":"Fiber Rackmount L3 Switches",
  "A5.5 Fiber In-Pole L2 Switches":  "Fiber In-Pole L2 Switches",
  "A9. L3 CPEs":                     "L3 CPEs",
};

// part number → price-list category (GENERATED from the price list)
export const PN_CATEGORY = {
  "506R61241": "C1. SFP Transceivers",
  "506R61242": "C1. SFP Transceivers",
  "506R30060": "A4.4 CHS-200 Related Items",
  "506R61253": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61254": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61265": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61267": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61268": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61270": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61271": "A5.3 Fiber Rackmount L2 Switches",
  "506R61272": "A5.3 Fiber Rackmount L2 Switches",
  "506R61274": "A5.4 Fiber Rackmount L3 Switches",
  "506R61275": "A5.4 Fiber Rackmount L3 Switches",
  "506R61277": "A5.3 Fiber Rackmount L2 Switches",
  "506R61278": "A5.3 Fiber Rackmount L2 Switches",
  "506R61283": "A5.3 Fiber Rackmount L2 Switches",
  "506R61284": "A5.3 Fiber Rackmount L2 Switches",
  "506R61286": "A5.3 Fiber Rackmount L2 Switches",
  "506R61287": "A5.3 Fiber Rackmount L2 Switches",
  "506R61289": "A5.3 Fiber Rackmount L2 Switches",
  "506R61290": "A5.3 Fiber Rackmount L2 Switches",
  "506R61292": "A5.4 Fiber Rackmount L3 Switches",
  "506R61293": "A5.4 Fiber Rackmount L3 Switches",
  "506R61263": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61295": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61245": "B1.5 GL900 CPEs",
  "501S61247": "B1.5 GL900 CPEs",
  "501RG0134": "A1.1 GL800 Solutions",
  "501RG0135": "A1.1 GL800 Solutions",
  "501RG0300": "B1.4 GL900 Headend Solutions",
  "501RG0301": "B1.4 GL900 Headend Solutions",
  "501RG0302": "B1.4 GL900 Headend Solutions",
  "EMSL00111": "D2.3 MetaASSIST EMS Feature Licenses",
  "501RG0303": "B1.4 GL900 Headend Solutions",
  "501RG0139": "A1.1 GL800 Solutions",
  "501RG0140": "A1.1 GL800 Solutions",
  "501RG0142": "A1.1 GL800 Solutions",
  "501RG0143": "A1.1 GL800 Solutions",
  "501RG0144": "A1.1 GL800 Solutions",
  "501RG0146": "A1.1 GL800 Solutions",
  "506R00013": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "501RG0145": "A1.1 GL800 Solutions",
  "501S20494": "A6. Repeater Related Products",
  "501S20495": "A6. Repeater Related Products",
  "501S20496": "A6. Repeater Related Products",
  "501S20502": "A6. Repeater Related Products",
  "506R62106": "A5.2 Fiber DIN Rail L3 Switches",
  "506R62108": "A5.1 Fiber DIN Rail L2 Switches",
  "506R00006D": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "501RG0121": "A2. ML600 Family",
  "501RG0122": "A2. ML600 Family",
  "501RG0151": "A1.1 GL800 Solutions",
  "501RG0078": "A2. ML600 Family",
  "506R32110": "A3.2 GL800/GL900ML500/ML600/ML700 Related Items",
  "506R61311": "A4.5 CHS-2000 Related Items",
  "504R60105": "A4.5 CHS-2000 Related Items",
  "502F60187A": "A4.5 CHS-2000 Related Items",
  "EMSL40118": "D2.3 MetaASSIST EMS Feature Licenses",
  "EMSL40119": "D2.3 MetaASSIST EMS Feature Licenses",
  "501RG0016": "A2. ML600 Family",
  "501RG0046": "A2. ML600 Family",
  "501RG0067": "A2. ML600 Family",
  "501RG0076": "A2. ML600 Family",
  "501RG0077": "A2. ML600 Family",
  "501RG0106": "A2. ML600 Family",
  "501RG0111": "A2. ML600 Family",
  "501RG0115": "A2. ML600 Family",
  "501RG0116": "A2. ML600 Family",
  "501RG0217": "A2. ML600 Family",
  "501RG0218": "A2. ML600 Family",
  "501RG0232": "A2.1 ML600D Family",
  "501RG0238": "A2. ML600 Family",
  "501RG0253": "A2. ML600 Family",
  "501RG0254": "A2. ML600 Family",
  "501RG0259": "A2. ML600 Family",
  "501RG0530": "A5.3 Fiber Rackmount L2 Switches",
  "501RG2097": "A6. Repeater Related Products",
  "501RG2099": "A6. Repeater Related Products",
  "501RG3230": "A2.1 ML600D Family",
  "501RG3231": "A2.1 ML600D Family",
  "501RG3240": "A2.1 ML600D Family",
  "501RG3255": "A2.1 ML600D Family",
  "501RG3355": "A2.1 ML600D Family",
  "501RG3358": "A2.1 ML600D Family",
  "501RG3375": "A2.1 ML600D Family",
  "501RG3378": "A2.1 ML600D Family",
  "501S20394": "A2.2 ML600 Configurations",
  "501S20435": "A4.7 ML2300 Configuration Examples",
  "501S20436": "A4.6 ML230 Configuration Examples",
  "501S20441": "A4.6 ML230 Configuration Examples",
  "501S20442": "A4.6 ML230 Configuration Examples",
  "501S20443": "A4.6 ML230 Configuration Examples",
  "501S20444": "A4.6 ML230 Configuration Examples",
  "501S20445": "A4.6 ML230 Configuration Examples",
  "501S20446": "A4.6 ML230 Configuration Examples",
  "501S20447": "A4.7 ML2300 Configuration Examples",
  "501S20448": "A4.7 ML2300 Configuration Examples",
  "501S20449": "A4.7 ML2300 Configuration Examples",
  "501S20450": "A4.7 ML2300 Configuration Examples",
  "501S20451": "A4.7 ML2300 Configuration Examples",
  "501S20452": "A4.7 ML2300 Configuration Examples",
  "501S20455": "A4.7 ML2300 Configuration Examples",
  "501S20456": "A4.6 ML230 Configuration Examples",
  "502R02110": "A4.1 Shelves",
  "502R05080": "A3.2 GL800/GL900ML500/ML600/ML700 Related Items",
  "502R20230": "A4.1 Shelves",
  "503R20132": "A4.3 MLU (Multiport Line Units)",
  "503R20164": "A4.3 MLU (Multiport Line Units)",
  "503R20232": "A4.3 MLU (Multiport Line Units)",
  "503R20264": "A4.3 MLU (Multiport Line Units)",
  "503R20270": "A4.5 CHS-2000 Related Items",
  "503R60042": "A4.2 SDU (Service Dispatch Units)",
  "503R60043": "A4.2 SDU (Service Dispatch Units)",
  "503RG3088": "A8.1 BBA Cards",
  "503RG3104": "A8.1 BBA Cards",
  "503RG3107": "A8.1 BBA Cards",
  "503RG3110": "A8.1 BBA Cards",
  "503RG3111": "A8.1 BBA Cards",
  "503RG4080": "A8.3 BBA Accessories",
  "504R06012": "C4.1 DSL Cables",
  "504R06017": "C4.1 DSL Cables",
  "504R06055": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R06060": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R06065": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R20010": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R20043": "C4.3 Power and Grounding cables",
  "504R20047": "C4.3 Power and Grounding cables",
  "504R20060": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R20110": "C4.1 DSL Cables",
  "504R20120": "C4.1 DSL Cables",
  "504R20140": "C4.1 DSL Cables",
  "504R20160": "C4.1 DSL Cables",
  "504R20180": "C4.1 DSL Cables",
  "504R24001": "C4.1 DSL Cables",
  "504R24014": "C4.1 DSL Cables",
  "504R24016": "C4.1 DSL Cables",
  "504R24017": "C4.1 DSL Cables",
  "504R60060": "C4.1 DSL Cables",
  "504R60062": "C4.1 DSL Cables",
  "504R60063": "C4.1 DSL Cables",
  "504R60064": "C4.1 DSL Cables",
  "504R60088": "C4.1 DSL Cables",
  "504R60094": "C4.3 Power and Grounding cables",
  "504R60098": "C4.1 DSL Cables",
  "504R60099": "C4.1 DSL Cables",
  "504R60100": "C4.1 DSL Cables",
  "504R60101": "C4.1 DSL Cables",
  "504R60102": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60106": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60107": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60108": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60109": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60110": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60119": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60120": "C4.2 Service, Alarm, Clock and Misc. cables",
  "504R60150": "C4.1 DSL Cables",
  "506R00002": "C1. SFP Transceivers",
  "506R00006": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R00006E": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R00008": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R00010": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R00012": "C1. SFP Transceivers",
  "506R00022": "C1. SFP Transceivers",
  "506R00032": "C1. SFP Transceivers",
  "506R00042": "C1. SFP Transceivers",
  "506R0116R": "A9. L3 CPEs",
  "506R0146R": "A9. L3 CPEs",
  "506R20230": "A4.4 CHS-200 Related Items",
  "506R30070": "A4.5 CHS-2000 Related Items",
  "506R32060": "C6. Remote Line Powered System (X-Pod/Tyco)",
  "506R32070": "C6. Remote Line Powered System (X-Pod/Tyco)",
  "506R32100": "C6. Remote Line Powered System (X-Pod/Tyco)",
  "506R51711": "C1. SFP Transceivers",
  "506R51712": "C1. SFP Transceivers",
  "506R51713": "C1. SFP Transceivers",
  "506R51715": "C1. SFP Transceivers",
  "506R51716": "C1. SFP Transceivers",
  "506R51750": "C1. SFP Transceivers",
  "506R61151": "C1. SFP Transceivers",
  "506R61154": "C1. SFP Transceivers",
  "506R61155": "C1. SFP Transceivers",
  "506R61158": "C1. SFP Transceivers",
  "506R61159": "C1. SFP Transceivers",
  "506R61162": "C1. SFP Transceivers",
  "506R61163": "C1. SFP Transceivers",
  "506R61164": "C1. SFP Transceivers",
  "506R61165": "C1. SFP Transceivers",
  "506R61169": "C1. SFP Transceivers",
  "506R61170": "C1. SFP Transceivers",
  "506R61171": "C1. SFP Transceivers",
  "506R61172": "C1. SFP Transceivers",
  "506R61181": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R61185": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R61186": "C1. SFP Transceivers",
  "506R61187": "C1. SFP Transceivers",
  "506R61188": "C1. SFP Transceivers",
  "506R61191": "A3.1 Power Supplies for GL800/GL900/ML500/ML600/ML700",
  "506R61205": "C1. SFP Transceivers",
  "506R61206": "C1. SFP Transceivers",
  "506R61207": "C1. SFP Transceivers",
  "506R61213": "C1. SFP Transceivers",
  "506R61235": "C1. SFP Transceivers",
  "506R62006": "A5.3 Fiber Rackmount L2 Switches",
  "506R62011": "A5.1 Fiber DIN Rail L2 Switches",
  "506R62016": "A5.3 Fiber Rackmount L2 Switches",
  "508R00680": "A4.5 CHS-2000 Related Items",
  "510K00060": "A3.2 GL800/GL900ML500/ML600/ML700 Related Items",
  "510K14497": "A6. Repeater Related Products",
  "510K14597": "A6. Repeater Related Products",
  "510K20099": "A6. Repeater Related Products",
  "510K20230": "A4.4 CHS-200 Related Items",
  "510K20270": "A4.5 CHS-2000 Related Items",
  "510K31032": "A8.2 BBA Enclosures",
  "510K31033": "A8.2 BBA Enclosures",
  "510K31034": "A8.2 BBA Enclosures",
  "510K31035": "A8.2 BBA Enclosures",
  "510K31036": "A8.2 BBA Enclosures",
  "510K31037": "A8.2 BBA Enclosures",
  "510K31220": "A8.2 BBA Enclosures",
  "510KG0064": "A2.2 ML600 Configurations",
  "510KG0065": "A2.2 ML600 Configurations",
  "510KG6241": "A2.2 ML600 Configurations",
  "510KG6381": "A2.2 ML600 Configurations",
  "510R10955": "A4.4 CHS-200 Related Items",
  "510R21070": "A3.2 GL800/GL900ML500/ML600/ML700 Related Items",
  "510R21080": "A3.2 GL800/GL900ML500/ML600/ML700 Related Items",
  "510R50955": "A3.2 GL800/GL900ML500/ML600/ML700 Related Items",
  "550A00046": "A4.5 CHS-2000 Related Items",
  "550A00047": "A4.5 CHS-2000 Related Items",
  "EMSL00105": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL00106": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL00107": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL00109": "D2.3 MetaASSIST EMS Feature Licenses",
  "EMSL00110": "D2.3 MetaASSIST EMS Feature Licenses",
  "EMSL00113": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL00114": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL00115": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL00116": "D2.2 MetaASSIST EMS NE License Keys",
  "EMSL40111": "D2.3 MetaASSIST EMS Feature Licenses",
  "EMSL40112": "D2.3 MetaASSIST EMS Feature Licenses",
  "506R61329": "A5.5 Fiber In-Pole L2 Switches",
  "506R61330": "A5.5 Fiber In-Pole L2 Switches",
  "506R61331": "A5.5 Fiber In-Pole L2 Switches",
  "506R61332": "A5.5 Fiber In-Pole L2 Switches",
  "EMSL00142": "D2.3 MetaASSIST EMS Feature Licenses",
  "EMSL00143": "D2.3 MetaASSIST EMS Feature Licenses",
  "506R61309": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61334": "B1.2 GL9000 Headend Solutions",
  "506R61335": "B1.2 GL9000 Headend Solutions",
  "506R61336": "B1.3 GL9000 CPEs",
  "506R61337": "B1.3 GL9000 CPEs",
  "506R61342": "B1.2 GL9000 Headend Solutions",
  "501S61246": "B1.5 GL900 CPEs",
  "506R61365": "B1.3 GL9000 CPEs",
  "EMSL00147": "D2.1 MetaASSIST EMS Site Licenses",
  "506R61252": "A5.1 Fiber DIN Rail L2 Switches",
  "506R62107": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61348": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61349": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61255": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61256": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61257": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61258": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61262": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61264": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61296": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61259": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61306": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61280": "A5.3 Fiber Rackmount L2 Switches",
  "506R61281": "A5.3 Fiber Rackmount L2 Switches",
  "506R61354": "C7. GL900/GL9000 Accessories",
  "506R61260": "A5.2 Fiber DIN Rail L3 Switches",
  "506R61261": "A5.1 Fiber DIN Rail L2 Switches",
  "506R61353": "C7. GL900/GL9000 Accessories",
  "506R61360": "C7. GL900/GL9000 Accessories",
  "506R61350": "A5.3 Fiber Rackmount L2 Switches",
  "506R61355": "C7. GL900/GL9000 Accessories",
  "506R61359": "C7. GL900/GL9000 Accessories",
  "506R61356": "C7. GL900/GL9000 Accessories",
  "504R60127": "C7. GL900/GL9000 Accessories",
  "504R60122": "C7. GL900/GL9000 Accessories",
  "506R61358": "C7. GL900/GL9000 Accessories",
  "506R61357": "C7. GL900/GL9000 Accessories",
  "506R61351": "C7. GL900/GL9000 Accessories",
  "501RG0186": "A1.1 GL800 Solutions",
  "501RG0188": "A1.1 GL800 Solutions",
  "501RG0189": "A1.1 GL800 Solutions",
};

// The single price-list "A2. ML600 Family" bucket actually spans four distinct
// product lines. Michal asked to split them so a user picks the right branch:
//   ML690x      the 16-pair high-density ML69xx / ML698x
//   ML650x      the S-series sync units (ML650SV / ML654S / ML658S)
//   ML640E/EL   the ML64xE / ML64xEL multi-pair units
//   ML600       the classic low-pair units (ML622 / ML624 / ML638 / ML684M)
export const ML600_SUBFAMILY = (model) => {
  const m = (model || "").toUpperCase();
  if (/^ML69/.test(m)) return "ML690x";
  if (/^ML65/.test(m)) return "ML650x";
  if (/^ML64/.test(m)) return "ML640E/EL";
  return "ML600";
};

// The filter label a part belongs to, or null if its category isn't mapped.
// For the ML600 family the sub-family is resolved from the model name.
export const filterOf = (pn, model) => {
  const base = CATEGORY_FILTER[PN_CATEGORY[pn]] || null;
  if (base === "ML600" && model) return ML600_SUBFAMILY(model);
  return base;
};

// The tabs shown in "Select device". Derived, not hand-listed: each tab is
// ordered by the smallest price-list code among the devices that use it (A1.1,
// A1.2, … A9), so the ML600 sub-families sort together where ML600 sat, in a
// fixed intra-family order. A tab only appears once a device uses it.
const ML600_TAB_ORDER = { "ML600": 0, "ML640E/EL": 1, "ML650x": 2, "ML690x": 3 };
function deriveCategories() {
  const codeOf = {};
  for (const d of DEVICES) {
    if (!d.cat) continue;
    const code = PN_CATEGORY[d.pn] || "";
    if (codeOf[d.cat] === undefined ||
        code.localeCompare(codeOf[d.cat], undefined, { numeric: true, sensitivity: "base" }) < 0)
      codeOf[d.cat] = code;
  }
  const labels = Object.keys(codeOf).sort((a, b) => {
    const c = codeOf[a].localeCompare(codeOf[b], undefined, { numeric: true, sensitivity: "base" });
    if (c) return c;
    return (ML600_TAB_ORDER[a] || 0) - (ML600_TAB_ORDER[b] || 0);
  });
  return labels.map(label => ({ key: label, label }));
}

// ════════════════════════════════════════════════════════════════════════════
//  DEVICES  (things the user can select as the primary product)
//  iface: copper = bonded G.SHDSL pairs · coax = G.hn "J" ports ·
//         fiber = has SFP uplink slots · poe = supplies PoE
// ════════════════════════════════════════════════════════════════════════════
// The device list is GENERATED from the price list (see devices.js and
// gen_devices.py). Price, datasheet and filter tab are attached here so those
// three concerns stay in one place; a part with no datasheet PDF on the price
// list falls back to its product-family page.
// Part numbers that must NOT appear as selectable devices (they stay in the
// price list and remain available as accessories/optics):
//  - GL800 units that are last-time-buy or only available H2 2027; the current
//    Commercial release offers only GL830-16O (501RG0139) and GL850L-16O
//    (501RG0134). (Michal review, Dec 2026.)
//  - GL901CS (506R61335) is GL9110C's G.hn coax SFP, not a head-end device — it
//    appears under GL9110C's optics/accessories instead.
export const NOT_DEVICE = new Set([
  "501RG0135", "501RG0140", "501RG0142", "501RG0143", "501RG0144", // GL850L-16R, GL830-8O, GL850L-8R, GL830-16R, GL830-8R
  "501RG0145", "501RG0146", "501RG0151",                           // GL820-2B, GL820-4B, GL820LP-4B
  "501RG0186", "501RG0188", "501RG0189",                           // GL880LP-4B, GL880P-4B, GL880-4B
  "506R61335",                                                     // GL901CS (coax SFP)
]);

export const DEVICES = DEVICE_ROWS.filter(d => !NOT_DEVICE.has(d.pn)).map(d => ({
  ...d,
  cat: filterOf(d.pn, d.model),
  datasheet: datasheetOf(d.pn) || ds(d.family),
  isDevice: true,
}));

export const CATEGORIES = deriveCategories();

// ════════════════════════════════════════════════════════════════════════════
//  ACCESSORIES  (grouped pools the engine draws from)
// ════════════════════════════════════════════════════════════════════════════
const A = (pn, model, desc, group, icon, family="ACCESSORY", extra={}) =>
  ({ pn, model, desc, group, icon, family,
     datasheet: datasheetOf(pn) || ds(family), ...extra });

export const POWER = {
  ML600: [
    A("506R00006",  "AC/DC PSU (NA)",  "AC-DC PSU for ML600/ML700/ML530", "power", "psu"),
    A("506R00006E", "AC/DC PSU (EU)",  "AC-DC PSU for ML600/ML700/ML530", "power", "psu"),
  ],
  DIN: [
    A("506R61181", "DIN PSU 24VDC",       "DIN-rail PSU 24VDC (no PoE)",      "power", "psu"),
    A("506R61185", "DIN PSU 24VDC +US",   "DIN-rail PSU 24VDC + US cables",   "power", "psu"),
    A("506R61191", "DIN PSU 48VDC PoE",   "DIN-rail PSU 48VDC with PoE",      "power", "psu", "ACCESSORY", { poe:true }),
  ],
  GL900: [
    A("506R00008",  "AC/DC PSU", "AC-DC PSU for GL900 (US/EU)", "power", "psu"),
  ],
  GL800: [
    A("506R00013",  "AC/DC PSU (NA)", "AC/DC PSU for GL800", "power", "psu"),
    A("506R00013E", "AC/DC PSU (EU)", "AC/DC PSU for GL800", "power", "psu"),
  ],
};

export const MOUNTS = {
  standalone: [
    A("510R21080", "Wall Mount Kit",   "Wall mount for ML600/ML700/GL800/GL900", "mount", "mount"),
    A("510R21070", "Rack Sleeve Kit",  "Rack-mount sleeve (holds 2 units)",      "mount", "mount"),
    // 510K00060 "Accessories Kit" was removed here when it was dropped from the
    // price list — it has no price and no replacement in A3.2, so it can't be
    // quoted. Re-add it if it returns to the list.
  ],
  din: [
    A("510R21080", "Wall Mount Kit",   "Optional wall mount (DIN clip integrated)", "mount", "mount"),
  ],
  chassis200: [
    A("510K20230", "CHS-200 Kit",  "Accessories kit for CHS-200",       "mount", "kit"),
    A("506R30060", "FCM-200",      "Fan Control Module for CHS-200",    "mount", "fan"),
  ],
  chassis2000: [
    A("506R30070", "Fan Module",   "Fan Control Module for CHS-2000B",  "mount", "fan"),
    A("550A00046", "SDU Flash",    "Flash card for SDU-450/G",          "mount", "card"),
  ],
};

export const SFPS = [
  A("506R00042", "1000Base-T",     "1000Base-T copper SFP",       "optics", "sfp"),
  A("506R00002", "1000Base-LX",    "1000Base-LX SMF (10 km)",     "optics", "sfp"),
  A("506R00012", "1000Base-SX",    "1000Base-SX MMF (500 m)",     "optics", "sfp"),
  A("506R00032", "100Base-FX SMF", "100Base-FX SMF (15 km)",      "optics", "sfp"),
  A("506R00022", "100Base-FX MMF", "100Base-FX MMF (2 km)",       "optics", "sfp"),
  A("506R61154", "2500Base-FX SMF","2.5G SMF (30 km)",            "optics", "sfp"),
  A("506R61155", "2500Base-FX MMF","2.5G MMF (500 m)",            "optics", "sfp"),
  A("506R61235", "10G-LR SFP+",    "10GBase-LR SMF (10 km)",      "optics", "sfp"),
];

export const CABLES_DSL = [
  A("504R20110", "Quad 10ft",   "DSL quad cable, 4×RJ-45, 10 ft",   "cabling", "cable"),
  A("504R20140", "Quad 100ft",  "DSL quad cable, 4×RJ-45, 100 ft",  "cabling", "cable"),
  A("504R20120", "Octal 10ft",  "DSL octal cable, 8×RJ-45, 10 ft",  "cabling", "cable"),
  A("504R20160", "Octal 100ft", "DSL octal cable, 8×RJ-45, 100 ft", "cabling", "cable"),
  A("504R20180", "Octal 150ft", "DSL octal cable, 8×RJ-45, 150 ft", "cabling", "cable"),
];

export const CABLES_LOOP = [
  A("504R60060", "Loop 25ft",  "64-pair copper loop, US, 25 ft",  "cabling", "cable"),
  A("504R60062", "Loop 100ft", "64-pair copper loop, US, 100 ft", "cabling", "cable"),
  A("504R60063", "Loop 150ft", "64-pair copper loop, US, 150 ft", "cabling", "cable"),
];

export const CABLES_PWR = [
  A("504R20047", "PWR/GND 14AWG", "Power/ground harness 20 ft, 48VDC 14AWG", "cabling", "cable"),
  A("504R20043", "PWR/GND 18AWG", "Power/ground harness 20 ft, 48VDC 18AWG", "cabling", "cable"),
];

// ════════════════════════════════════════════════════════════════════════════
//  COMPATIBILITY ENGINE
//  Returns the ordered list of accessory "slots" for a given device.
//  Each slot: { key, label, note, multi, options[] }
// ════════════════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════════════════
//  COMPATIBILITY ENGINE
//  Ported from the Access quote tool's "Wizard-Node" form. Every rule below
//  switches on a real AutoRepeaterInfo column (see ari.js), not on hand-tagged
//  guesses. Where a device is absent from AutoRepeaterInfo the engine falls
//  back to the legacy iface tags and marks the slot as unverified.
// ════════════════════════════════════════════════════════════════════════════

// Wizard rule: the SFP list is filtered to the port's speed class.
//   "None"       → no SFP cage at all
//   "100"        → 100 only          · "1000" → 1000 only
//   "100/1000"   → anything that is not 2500 and not 10GE
//   "2500/10GE"  → anything that is not 100 and not 1000
function sfpsFor(sfpInfo) {
  const all = POOL["SFP"] || [];
  switch (sfpInfo) {
    case "None": case null: case undefined: return [];
    case "100":  return all.filter(s => s.sfpInfo === "100");
    case "1000": return all.filter(s => s.sfpInfo === "1000");
    case "100/1000":
      return all.filter(s => s.sfpInfo !== "2500" && s.sfpInfo !== "10GE");
    case "2500/10GE":
      return all.filter(s => s.sfpInfo !== "100" && s.sfpInfo !== "1000");
    case "100/1000/2500": case "All":
      return all;
    default: return all;
  }
}

// The wizard groups PN Types into product families, then branches on family.
const isML5xx = (a) => a.type === "PTPR Fiber" || a.type === "PTPD Fiber";

// Wizard rule: copper cable is chosen by the device's pair count.
//   0 pairs → no cable offered · ML600D uses its own cable family
//   16 or 32 → 16-pair cables · 8 → 8-pair · fewer → the small cables
//   ML5xx fiber switches → suppressed entirely, whatever their pair count:
//   their copper side is G.hn over existing plant, not an Actelis harness.
function cablesFor(a) {
  if (!a || !a.pairs) return [];
  if (isML5xx(a)) return [];
  if (a.type === "PTP-D") return POOL["PTP-D Cable"] || [];
  const pool = POOL["ML600 Cable (No PFU)"] || [];
  if (a.pairs === 16 || a.pairs === 32) return pool.filter(c => c.pairs === 16);
  if (a.pairs === 8) return pool.filter(c => c.pairs === 8);
  return pool.filter(c => c.pairs != null && c.pairs < 8);
}

// Wizard rule: a 32-pair unit consumes two cables; everything else one.
export const cableQtyFor = (a) => (a && a.pairs === 32 ? 2 : 1);

// Wizard rule: the AC/DC adapter pool depends on the product family, and for
// ML600D on whether the unit is a PoE/48V variant (description suffix).
function powerPoolFor(a) {
  if (!a) return { pool: [], note: "" };
  const poe = a.desc && /(TP|P-M|60V\))$/.test(a.desc.trim());
  switch (a.type) {
    case "PTP-D":
      return { pool: POOL[poe ? "PTP-D ACPOE" : "PTP-D AC"] || [], note: "" };
    case "PTP TDM":
      return { pool: POOL["PTP ML650x AC"] || [], note: "" };
    case "PTP ML620i CPE": case "PTP ML620i Bundle":
      return { pool: POOL["PTP ML620i AC"] || [], note: "" };
    case "PTP ML700 CO": case "PTP ML700 CPE":
      return { pool: POOL["PTP ML700 AC"] || [], note: "" };
    case "PTPR Fiber": case "PTPD Fiber":
      // Power Input: 0 built-in · 1 DC feed · 2 DIN non-PoE · 3 DIN PoE
      if (a.powerInput === 2) return { pool: POOL["PTP-D AC"] || [], note: "" };
      if (a.powerInput === 3) return { pool: POOL["PTP-D ACPOE"] || [], note: "" };
      if (a.powerInput === 1) return { pool: [], note: "DC-fed. No AC adapter listed for this unit." };
      return { pool: [], note: "Power built in. No external PSU required." };
    default:
      return { pool: POOL["PTP AC"] || [], note: "" };
  }
}

// Wizard rule: craft cable part number depends on family and OEM variant.
// For ML5xx the wizard only offers one at all when OEM is "FB" or the model is
// an ML56xx; the rest of that family has no craft cable option.
function craftFor(a) {
  if (!a) return [];
  if (isML5xx(a)) {
    const ml56 = a.desc && a.desc.trim().slice(0, 4) === "ML56";
    return (a.oem === "FB" || ml56) ? (POOL["Craft ML5xx"] || []) : [];
  }
  if (a.type === "PTP-D") {
    if (a.oem === "DT")   return POOL["Craft Cable ML600DT"] || [];
    if (a.oem === "NewD") return POOL["Craft Cable ML600D New"] || [];
    return POOL["Craft Cable ML600D"] || [];
  }
  return POOL["Craft Cable"] || [];
}

// Wizard rule: the DC-power-cable option (its CODCPower checkbox) is only
// exposed for ML500/ML600/ML700 and for the DC-fed ML5xx variants. ML620i and
// the AC-only ML5xx units never show it. The part number then depends on the
// chassis/product type.
function dcCableFor(a, device) {
  if (!a) return [];
  if (isML5xx(a)) {
    // PTMPModel comes from the description suffix: -DC and -AD are DC-fed.
    const suf = (a.desc || "").trim().slice(-2).toUpperCase();
    if (suf !== "DC" && suf !== "AD") return [];
  }
  if (a.type === "PTP ML620i CPE" || a.type === "PTP ML620i Bundle") return [];
  if (device.form === "chassis") {
    // The wizard picks the shelf's DC cable by testing the description for
    // "Chassis 2000" (ML2300) versus the 100/200 shelves (ML230). Match on the
    // model number rather than an exact string so a renamed SKU still resolves.
    const big = /2000/.test(device.model || "");
    return POOL[big ? "ML2300 DC Cable" : "ML130/230 DC Cable"] || [];
  }
  return POOL["ML600 DC Cable"] || [];
}

// Wizard rule: mounting is suppressed for DIN-rail and OEM="NA" products; the
// kit's own NumPairs is its slot count (a 2-slot kit serves two units).
function mountsFor(a, device) {
  if (!a) return [];
  if (a.oem === "NA") return [];
  if (a.type === "PTP-D") return [];
  if (a.type === "PTPR Fiber" || a.type === "PTPD Fiber") {
    if (a.oem === "TL" || a.oem === "FB")
      return (POOL["ML5xx Mounting"] || []).filter(m => m.oem === a.oem);
  }
  return POOL["ML600 Mounting"] || [];
}

// Map an AutoRepeaterInfo pool row into the option shape the UI renders. The
// datasheet is the part's own PDF from the price list where one exists.
const opt = (o, group, icon) => ({
  pn: o.pn, model: o.pn,
  // Prefer the fuller price-list description over the terse AutoRepeaterInfo one
  // (Michal: cables need real descriptions). Fall back to the engine's short text.
  desc: descriptionOf(o.pn) || o.desc || "",
  group, icon,
  // Only link a datasheet when the price list actually names a PDF for this part
  // (Michal: datasheet icons on accessories with no datasheet are misleading).
  datasheet: datasheetOf(o.pn) || null,
});

// SDU/MLU/cable rows in AutoRepeaterInfo carry the model name ("MLU-32DF") in
// their Description, so surface that as the title and the price-list full
// description (when present) as the subtitle — the opposite of a spec-style row.
const optCard = (o, group, icon) => ({
  pn: o.pn, model: o.desc || o.pn,
  desc: (descriptionOf(o.pn) || "").replace(/^[^;]*;\s*/, "") || "",
  group, icon, datasheet: datasheetOf(o.pn) || DS_PRODUCTS,
});

// ── Chassis (shelf) configuration ────────────────────────────────────────────
// Ported from the wizard's CO_Model_AfterUpdate chassis branch. A shelf is built
// from an SDU (management card), one or more MLU line cards, and the MDF cable
// that matches the chosen MLU. Slot counts come from the wizard's MLUQty
// rowsources: CHS-200 = 2 slots, CHS-2000/2000B = 4.
// ── Hand-curated accessory supplements for the G.hn coax aggregators ─────────
// GL9104C has no compatibility-matrix column, so its accessories are taken from
// the GL9104C User Manual (Rev A1.3.1): G.hn coax CPEs and an optional 2.5G
// uplink SFP (the power adaptor ships in the box; coax ports are built in, so no
// GL901CS SFP is needed — unlike the GL9110C). The C7 "GL900/GL9000 Accessories"
// coax parts are shared by both coax aggregators.
const GL9104C_ACC = [
  { pn:"506R61337", status:"OPT", desc:"GL93C — G.hn coax CPE, 2× 10/100/1000BaseT", note:"G.hn endpoint — choose per subscriber." },
  { pn:"506R61365", status:"OPT", desc:"GL93C-P — G.hn coax CPE with PoE",           note:"G.hn endpoint with PoE." },
  { pn:"506R61336", status:"OPT", desc:"GL93C-W — G.hn coax CPE with Wi-Fi 6",        note:"G.hn endpoint with integrated Wi-Fi 6." },
  { pn:"506R61154", status:"OPT", desc:"2500Base-FX SMF SFP (30 km)",                 note:"Optional 2.5G fibre uplink — or use the RJ-45 uplink." },
  { pn:"506R61155", status:"OPT", desc:"2500Base-FX MMF SFP (500 m)",                 note:"Optional 2.5G fibre uplink — or use the RJ-45 uplink." },
];
const GHN_COAX_ACC = [
  { pn:"506R61355", status:"OPT", desc:"GL9-SPL2 — 2-way coax splitter, 5–2300 MHz, F-type", note:"Coax distribution." },
  { pn:"506R61354", status:"OPT", desc:"GL9-SPL4 — 4-way coax splitter, 5–2300 MHz, F-type", note:"Coax distribution." },
  { pn:"506R61353", status:"OPT", desc:"GL9-SPL8 — 8-way coax splitter, 5–2400 MHz, F-type", note:"Coax distribution." },
  { pn:"506R61360", status:"OPT", desc:"GL9-DPX42 — diplexer, 42/54 MHz (low split)",        note:"Combines G.hn with CATV/MoCA on one coax." },
  { pn:"506R61359", status:"OPT", desc:"GL9-DPX85 — diplexer, mid split (85/105 MHz)",        note:"Combines G.hn with CATV/MoCA on one coax." },
  { pn:"506R61356", status:"OPT", desc:"GL9-DPX204 — diplexer, 204/258 MHz (high split)",      note:"Combines G.hn with CATV/MoCA on one coax." },
  { pn:"504R60127", status:"OPT", desc:"GL9-CBL30 — coax jumper, 30 cm, 75 Ω, F-type",         note:"Short coax jumper." },
  { pn:"504R60122", status:"OPT", desc:"GL9-CBL90 — coax jumper, 91 cm, 75 Ω, F-type",         note:"Short coax jumper." },
  { pn:"506R61358", status:"OPT", desc:"75 Ω coax terminator, F-type",                         note:"Terminate unused coax ports/splitter legs." },
  { pn:"506R61357", status:"OPT", desc:"USB 5V-to-12V power cable",                            note:"Alternative power from a USB source." },
];

// Only ever offer parts that are on the current Commercial price list. The ARI
// and compatibility pools still carry EOL part numbers; with no price they can't
// be quoted, so they are dropped from every slot the engine builds.
const dropUnpriced = (slots) => {
  for (const s of slots)
    if (Array.isArray(s.options)) s.options = s.options.filter(o => priceOf(o.pn) != null);
  return slots;
};

// Build uplink-SFP options for an SDU part number (shared by the SDU-as-device
// and the SDU-card-in-a-chassis paths).
function sduSfpOptions(sduPn) {
  const allow = SDU_SFP[sduPn] || ["100", "1000"];
  return (POOL["SFP"] || [])
    .filter(s => allow.includes(s.sfpInfo))
    .map(o => opt(o, "Optics (SFP)", "sfp"));
}

function buildChassisSlots(device, sel = {}) {
  const model = (device.model || "").toUpperCase();

  // An MLU or SDU chosen as the top-level device is a card, not a shelf, so it
  // must not offer the shelf's SDU/MLU card slots (Michal #19).
  if (model.startsWith("MLU")) {
    // A line card still needs its own MDF cable.
    const { pool, perCard } = chassisCablesFor(device.model || "");
    const slots = [];
    if (pool.length)
      slots.push({ key: "chassiscable", label: "MDF cable", multi: true,
        options: pool.map(o => optCard(o, "MDF cable", "cable")),
        note: perCard > 1 ? "Two cables per line card." : "One cable per line card." });
    return dropUnpriced(slots);
  }
  if (model.startsWith("SDU")) {
    // An SDU has fiber uplinks — offer its SFPs (Michal #20).
    const sfps = sduSfpOptions(device.pn);
    return dropUnpriced(sfps.length
      ? [{ key: "optics", label: "Uplink SFPs", multi: true, options: sfps,
           note: "Uplink SFPs for this SDU." }]
      : []);
  }

  const is2000 = /2000/.test(device.model || "");
  const mluSlots = is2000 ? 4 : 2;

  // Wizard SDU rule: CHS-200 offers the SDU-45x family; the larger shelf offers
  // the full SDU list.
  const sdu = is2000
    ? (POOL.SDU || [])
    : (POOL.SDU || []).filter(o => /SDU-45/.test(o.desc || ""));

  // Wizard MLU rule: exclude the rear-access "…DR"/"MLU-32ER" variants on these
  // front-access shelves (the tool defaults to the DF/EF front cards).
  const mlu = (POOL.MLU || []).filter(o => !/-32ER\b/.test(o.desc || ""));

  const slots = [
    { key: "sdu", label: "SDU (management)", multi: false,
      options: sdu.map(o => optCard(o, "SDU", "card")),
      note: "One Service Dispatch Unit per shelf." },
    { key: "mlu", label: "MLU line cards", multi: true, maxQty: mluSlots,
      options: mlu.map(o => optCard(o, "MLU", "card")),
      note: `Up to ${mluSlots} line cards in this shelf.` },
  ];

  // SDU uplink SFPs: shown once an SDU card is selected (Michal #1). sel.sdu is
  // the chosen SDU's part number (the SDU slot is single-select).
  if (sel.sdu) {
    const sfps = sduSfpOptions(sel.sdu);
    if (sfps.length)
      slots.push({ key: "optics", label: "SDU uplink SFPs", multi: true,
        options: sfps, note: "Uplink SFPs for the selected SDU." });
  }

  // The MDF cable depends on which MLU is chosen, so it only appears once one is
  // picked. A 32EF card takes two cables per card; the others take one.
  const picked = sel.mlu || [];
  const mluDesc = picked.length
    ? (mlu.find(o => o.pn === picked[0].pn) || {}).desc
    : null;
  if (mluDesc) {
    const { pool, perCard } = chassisCablesFor(mluDesc);
    if (pool.length) {
      slots.push({ key: "chassiscable", label: "MDF cable", multi: true,
        options: pool.map(o => optCard(o, "MDF cable", "cable")),
        note: perCard > 1 ? "Two cables per line card." : "One cable per line card." });
    }
  }

  return dropUnpriced(slots);
}

// Rear-access (…DR / …ER) MLU cards don't terminate at the front of the card.
// Copper pairs land on the chassis rear panel via the 128-pin DIN copper-loop
// cable (price list: "Used for CHS-200/CHS-2000B Rear Access"), so they take a
// different cable from the front (DF, FCI-connector) cards (Michal #2).
const REAR_COPPER_LOOP = [
  { pn: "504R60060", desc: "64-pair DIN rear-access copper loop, 25 ft" },
  { pn: "504R60062", desc: "64-pair DIN rear-access copper loop, 100 ft" },
  { pn: "504R60063", desc: "64-pair DIN rear-access copper loop, 150 ft" },
];

// The MDF cable family for a chosen MLU card. Wizard rule (per MLU Description):
//   …DR / Rear Access → the 128-pin DIN rear-access copper-loop cable
//   MLU-32EF → the 32EF cable, two per card · MLU-64Dx → the 64DF cable
//   everything else → the 32DF cable. NA uses the US-length variants.
export function chassisCablesFor(mluDesc) {
  const d = mluDesc || "";
  if (/DR\b|Rear Access/i.test(d)) return { pool: REAR_COPPER_LOOP, perCard: 1 };
  if (/MLU-32EF/.test(d)) return { pool: POOL["MLU-32EF Cable US"] || [], perCard: 2 };
  if (/64/.test(d))       return { pool: POOL["MLU-64DF Cable US"] || [], perCard: 1 };
  return { pool: POOL["MLU-32DF Cable US"] || [], perCard: 1 };
}

export function buildSlots(device, sel = {}) {
  if (!device) return [];
  const a = attrsOf(device.pn);
  const slots = [];

  // Devices the Access wizard never covered (the newer G.hn lines) fall back
  // to the legacy tags. Flag it rather than implying the same authority.
  if (!a) return buildSlotsLegacy(device);

  // A shelf is configured by its cards, not by the accessory chain a standalone
  // unit uses. Hand off to the chassis builder.
  if (device.form === "chassis") return buildChassisSlots(device, sel);

  // ── POWER ────────────────────────────────────────────────────────────────
  // The AC/DC adapter and the DC power/ground harness are alternative power-feed
  // methods (mains vs a −48 V plant), so they share one single-select Power slot
  // rather than the harness showing as an always-on extra cable (Michal #21).
  const { pool: psus, note: pnote } = powerPoolFor(a);
  const dc = dcCableFor(a, device);
  const dcAvail = dc.length > 0 && a.powerInput !== 0;
  if (device.form === "chassis") {
    slots.push({ key:"power", label:"Power", multi:false, options:[],
      note:"Shelf-powered. Configure PSU modules in the chassis build." });
  } else {
    const powerOpts = [
      ...psus.map(o => opt(o, "Power", "psu")),
      ...(dcAvail ? dc.map(o => opt(o, "Power", "cable")) : []),
    ];
    const note = pnote
      || (powerOpts.length
          ? (dcAvail && psus.length
              ? "Choose the AC/DC adapter, or the DC power/ground harness for a −48 V plant feed."
              : "")
          : "No AC adapter listed for this unit.");
    slots.push({ key:"power", label:"Power", multi:false, options: powerOpts, note });
  }

  // ── MOUNTING ──────────────────────────────────────────────────────────────
  const mounts = mountsFor(a, device);
  const mountOpt = (o) => { const x = opt(o, "Mounting", "mount");
    return MOUNT_LABELS[o.pn] ? { ...x, model: MOUNT_LABELS[o.pn] } : x; };
  if (mounts.length) {
    // The sleeve extension slide kit bolts onto the rack sleeve, so keep it out
    // of the main (single-select) mount list and expose it only once the rack
    // sleeve is the chosen mount (Michal #17).
    const base = mounts.filter(o => o.pn !== SLEEVE_EXT_PN);
    slots.push({ key:"mount", label:"Mounting", multi:false,
      options: base.map(mountOpt),
      note:"A 2-slot kit holds two units." });
    const ext = mounts.find(o => o.pn === SLEEVE_EXT_PN);
    if (ext && sel.mount === SLEEVE_PN) {
      slots.push({ key:"mountext", label:"Rack sleeve extension", multi:false,
        options: [mountOpt(ext)],
        note:"Optional rear-access extension — fits onto the rack sleeve kit." });
    }
  } else {
    slots.push({ key:"mount", label:"Mounting", multi:false, options:[],
      note: a.type === "PTP-D" ? "35 mm DIN-rail clip integrated."
          : a.oem === "NA"     ? "Rack ears / clip integrated."
          : "No mount kit required." });
  }

  // ── OPTICS (SFP) ──────────────────────────────────────────────────────────
  let sfps = sfpsFor(a.sfpInfo);
  let sfpLabel = a.sfpInfo;
  // GL7000 industrial switches also take 2.5G SFPs, which their
  // AutoRepeaterInfo SFP-Info ("100/1000") omits (Michal #9). They have no 10G.
  if (device.family === "GL7000") {
    const want = new Set(["100", "1000", "2500"]);
    sfps = (POOL["SFP"] || []).filter(s => want.has(s.sfpInfo));
    sfpLabel = "100/1000/2500";
  }
  if (sfps.length) {
    const cap = a.sfpQty && a.sfpQty > 0 ? a.sfpQty : 1;
    slots.push({ key:"optics", label:"Optics (SFP)", multi:true, maxQty:cap,
      options: curateOptions(device, sfps.map(o => opt(o, "Optics (SFP)", "sfp"))),
      note:`${sfpLabel} ports · up to ${cap} SFP${cap > 1 ? "s" : ""}.` });
  } else {
    slots.push({ key:"optics", label:"Optics (SFP)", multi:false, options:[],
      note:"No SFP cage on this unit." });
  }

  // ── CABLING ───────────────────────────────────────────────────────────────
  const cables = cablesFor(a);
  if (cables.length) {
    const q = cableQtyFor(a);
    slots.push({ key:"cabling", label:"Cabling", multi:true,
      options: cables.map(o => opt(o, "Cabling", "cable")),
      note:`${a.pairs} pairs${q > 1 ? ` · takes ${q} cables per unit` : ""}.` });
  } else {
    slots.push({ key:"cabling", label:"Cabling", multi:false, options:[],
      note: a.pairs === 0 ? "No copper pairs — fiber/coax only."
                          : "No cable kit required." });
  }

  // ── CRAFT CABLE ───────────────────────────────────────────────────────────
  const craft = craftFor(a);
  if (craft.length) {
    slots.push({ key:"craft", label:"Craft cable", multi:false,
      options: craft.map(o => opt(o, "Craft cable", "cable")),
      note:"Optional local console cable." });
  }

  return dropUnpriced(slots);
}

// SFP speed rules for the G.hn lines (configured off the legacy path, so no
// AutoRepeaterInfo SFP-Info to filter by). Speed classes match the pool's
// sfpInfo: "100" (FE), "1000" (GE), "2500" (2.5G), "10GE" (10G).
//  - GL9110C: 10G uplink only (Michal #6).
//  - GL9104C: 2.5G uplink (or RJ-45).
//  - GL830-16O / GL850L-16O: GE + 2.5G, 2.5G recommended, no 10G (Michal #12/#13).
const LEGACY_OPTICS = [
  { test: (m) => m.startsWith("GL9110"), allow: ["10GE"],               rec: ["10GE"], note: "10G uplink SFP+." },
  { test: (m) => m.startsWith("GL9104"), allow: ["2500"],               rec: ["2500"], note: "2.5G uplink SFP (or use the RJ-45 uplink)." },
  { test: (m) => m.startsWith("GL850L"), allow: ["100", "1000", "2500"], rec: ["2500"], note: "FE / GE / 2.5G SFP ports — 2.5G recommended." },
  { test: (m) => m.startsWith("GL830"),  allow: ["1000", "2500"],        rec: ["2500"], note: "GE / 2.5G SFP ports — 2.5G recommended." },
];

// Friendly short labels for the shared mounting-kit part numbers, so the ARI
// path shows readable names ("Rack Sleeve Kit") rather than raw PNs, matching
// the legacy GL800 path (Michal #16).
const MOUNT_LABELS = {
  "510R21070": "Rack Sleeve Kit",
  "510R21080": "Wall Mount Kit",
  "510R50955": "Wall Mount Kit (flat-faced)",
  "502R05080": "Sleeve Extension Slide Kit",
};
const SLEEVE_PN = "510R21070";       // rack mount sleeve
const SLEEVE_EXT_PN = "502R05080";   // sleeve extension slide kit (add-on)

// Uplink SFP speed classes each SDU exposes (per its datasheet). SDU-450 has
// FE/GE uplinks; the -450G variant adds GE/2.5GE. Used to offer the right SFPs
// when an SDU is chosen — as a device or as a card in a chassis (Michal #1/#20).
const SDU_SFP = {
  "503R60042": ["100", "1000"],          // SDU-450  : 4x FE/GE
  "503R60043": ["100", "1000", "2500"],  // SDU-450G : 4x FE/GE + 4x GE/2.5GE
};

// ── Fallback for devices absent from AutoRepeaterInfo (GL800/GL900/GL9000) ───
function buildSlotsLegacy(device) {
  const { form, iface = {}, family } = device;
  const m = (device.model || "").toUpperCase();
  const slots = [];
  const U = "Not in the Access data — verify before quoting.";

  if (iface.powerBuiltIn) {
    slots.push({ key:"power", label:"Power", multi:false, options:[],
      note:`Power built in (${iface.powerBuiltIn}).` });
  } else if (family === "GL9000HE") {
    // GL9110C is AC powered (no external PSU); GL9104C ships with its power
    // adaptor in the box — so neither offers a power supply line.
    slots.push({ key:"power", label:"Power", multi:false, options:[],
      note: (device.model || "").toUpperCase().startsWith("GL9104")
        ? "Power adaptor included in the box."
        : "AC powered — no external power supply required." });
  } else if (form === "cpe") {
    slots.push({ key:"power", label:"Power", multi:false,
      options: family === "GL900CPE" ? POWER.GL900 : [],
      note: family === "GL900CPE" ? U : "" });
  } else if (form === "din" || form === "inpole") {
    // PoE units (GL5xxx-P, GL7000-P, …) take only the 48V/240W PoE PSU — not
    // the 24V no-PoE adapters (Michal #10). Non-PoE units take the 24V ones.
    slots.push({ key:"power", label:"Power", multi:false,
      options: iface.poe ? POWER.DIN.filter(p => p.poe) : POWER.DIN.filter(p => !p.poe), note:U });
  } else if (family === "GL800") {
    slots.push({ key:"power", label:"Power", multi:false, options:POWER.GL800, note:U });
  } else if (family === "GL900HE") {
    slots.push({ key:"power", label:"Power", multi:false, options:POWER.GL900, note:U });
  } else {
    slots.push({ key:"power", label:"Power", multi:false, options:POWER.ML600, note:U });
  }

  if (form === "standalone")
    slots.push({ key:"mount", label:"Mounting", multi:false, options:MOUNTS.standalone, note:U });
  else
    slots.push({ key:"mount", label:"Mounting", multi:false, options:[], note:"Integrated." });

  if (iface.fiber) {
    const rule = LEGACY_OPTICS.find(r => r.test(m));
    let opts, note;
    if (rule) {
      // Restrict to the unit's actual SFP speeds and tag the recommended ones;
      // no "conditional" badges on these (Michal #6/#13).
      opts = (POOL["SFP"] || [])
        .filter(s => rule.allow.includes(s.sfpInfo))
        .map(o => {
          const isRec = rule.rec.includes(o.sfpInfo);
          return { ...opt(o, "Optics (SFP)", "sfp"),
                   matrixStatus: isRec ? "OPT" : null, recommended: isRec,
                   matrixNote: "", matrixCategory: "SFP" };
        });
      note = rule.note;
    } else {
      opts = curateOptions(device, (POOL["SFP"] || []).map(o => opt(o, "Optics (SFP)", "sfp")));
      note = U;
    }
    // The GL901CS G.hn coax SFP belongs with the GL9110C under Optics, not as a
    // loose accessory or a selectable headend device (Michal #5). It is the
    // required coax-side SFP, so list it first and keep the 10G uplink below.
    if (m.startsWith("GL9110")) {
      opts = [
        { ...opt({ pn: "506R61335" }, "Optics (SFP)", "sfp"),
          matrixStatus: "REQ", recommended: true, matrixNote: "", matrixCategory: "SFP" },
        ...opts,
      ];
      note = "GL901CS coax SFP (required) + 10G uplink SFP+.";
    }
    slots.push({ key:"optics", label:"Optics (SFP)", multi:true, options: opts, note });
  }

  // GL91T is a G.hn-over-phoneline CPE — it has no DSL cable kit, so offer no
  // cabling at all (Michal #23).
  if (iface.copper && m.startsWith("GL91T"))
    { /* no cabling slot */ }
  else if (iface.copper)
    slots.push({ key:"cabling", label:"Cabling", multi:true,
      options:(POOL["ML600 Cable (No PFU)"] || []).map(o => opt(o, "Cabling", "cable")), note:U });
  else if (iface.coax)
    slots.push({ key:"cabling", label:"Cabling", multi:false, options:[],
      note:"Runs over existing coax." });

  // Accessories for the G.hn lines (GL800/GL900/GL9000): coax SFPs, G.hn CPEs,
  // DSL cables, power and mounting. Three sources, merged and de-duplicated:
  //   1. the compatibility matrix (device's QIG/QIS), where it has a column;
  //   2. the GL9104C user-manual supplement (that unit has no matrix column);
  //   3. the shared C7 coax accessories, for the GL9104C/GL9110C aggregators.
  // Matrix entries win on status. Parts already in a slot above are not repeated;
  // unpriced/non-Commercial ones are dropped by dropUnpriced. Each carries a
  // REQ/INC/OPT/COND badge in the UI.
  const accById = new Map();
  for (const a of matrixAccessoriesFor(device)) accById.set(a.pn, a);
  const coaxAgg = m.startsWith("GL9104") || m.startsWith("GL9110");
  const supp = [];
  if (m.startsWith("GL9104")) supp.push(...GL9104C_ACC);
  if (coaxAgg) supp.push(...GHN_COAX_ACC);
  for (const a of supp) if (!accById.has(a.pn)) accById.set(a.pn, a);

  // The G.hn coax CPEs (GL93C, GL93C-W, GL91…) have no SFP cage — drop any
  // SFP-category accessory the matrix suggests for them (Michal #22/#24).
  const isCpe = family === "GL9000CPE" || family === "GL900CPE";
  const already = new Set(slots.flatMap(s => (s.options || []).map(o => o.pn)));
  const acc = [...accById.values()]
    .filter(a => !already.has(a.pn))
    .filter(a => !(isCpe && (/\bSFP\b/i.test(a.category || "") || /\bSFP\b/i.test(a.desc || ""))))
    .map(a => ({ ...opt({ pn: a.pn, desc: a.desc }, "Accessories", "accessory"),
                 matrixStatus: a.status, recommended: true,
                 matrixNote: a.note || "", matrixCategory: a.category || "" }));
  if (acc.length)
    slots.push({ key:"accessories", label:"Recommended accessories", multi:true,
      options: acc,
      note:"Coax SFPs, CPEs, cables and power documented for this unit." });

  return dropUnpriced(slots);
}

// True when the device's rules come from AutoRepeaterInfo rather than fallback.
export const isVerified = (device) => !!(device && attrsOf(device.pn));

// Placement (Indoor/Outdoor/Pole) was removed from the UI — the wizard has no
// such rule and it fed nothing but a PDF label.
