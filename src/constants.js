// ─── NATIVE GROUNDWORKS QUOTE BUILDER — CONSTANTS ────────────────────────────
// All rates confirmed and locked. Edit here to update everywhere.

export const QUOTE_SHEET_URL = "https://script.google.com/macros/s/AKfycby973CptoCLLshAbzZyeB9rtqdnHUa5jaqgRmnvdVCsKALANglD5nM-q05inJyurqd5mg/exec";
export const LEAD_SHEET_URL  = "https://script.google.com/macros/s/AKfycbyNN8pptgKlleXOY1q8nEjKFU6-4JYqPKI4IlLgdNN5WMvTDKauwuKNp0x8p0kDAGU7Jg/exec";

// ─── COLORS & THEME ───────────────────────────────────────────────────────────
export const C = {
  bg:"#0f1410",surface:"#171d13",card:"#1e2719",border:"#2c3a20",
  accent:"#7ab832",gold:"#c8951a",text:"#e8eddf",muted:"#6b8050",
  faint:"#232e18",danger:"#b83232",warn:"#c87820",success:"#3a9648",
  teal:"#2a9d8f",purple:"#7b68ee",
  mono:"'JetBrains Mono',monospace",sans:"'Inter',sans-serif",
};

// ─── CREW ─────────────────────────────────────────────────────────────────────
export const HOURS_PER_DAY = 10;
export const CREW_OPTIONS = [
  {size:2, rate:100, label:"2-Man Crew",  sub:"$100/man-hr"},
  {size:3, rate:82,  label:"3-Man Crew",  sub:"$82/man-hr"},
  {size:4, rate:70,  label:"4-Man Crew",  sub:"$70/man-hr"},
];
export const DEFAULT_CREW = 3;
export const DEFAULT_MARKUP = 15;

// ─── EQUIPMENT — CLIENT DAY RATES ─────────────────────────────────────────────
export const EQUIP = {
  excavator: {id:"excavator", label:"Mini Excavator",  clientPerDay:350, rentalPerDay:350},
  skid:      {id:"skid",      label:"Mini Skid Steer", clientPerDay:300, rentalPerDay:300},
  sod_cut:   {id:"sod_cut",   label:"Sod Cutter",      clientPerDay:null,rentalPerDay:100},
  trencher:  {id:"trencher",  label:"Trencher",         clientPerDay:null,rentalPerDay:350},
};
// Mini x and skid show as separate client line items with markup
// Sod cutter and trencher are rental costs folded into job cost

// ─── EXCAVATION — UNIVERSAL FORMULAS ──────────────────────────────────────────
export const OVERAGE        = 1.10;   // 10% area overage on all material calcs
export const FLUFF          = 1.25;   // loose dirt expansion factor
export const CY_TO_TONS     = 1.6;    // CY × 1.6 = tons (aggregate)
export const ECONOMY_N      = 0.841;  // economy of scale exponent (bigger jobs faster per unit)

// Paver / open excavation rates (full setup: excav + skid)
export const PAVER_DIG_CY_PER_CREW_HR   = 2.84;  // anchor: 12.2 CY in 4.3 hrs
export const PAVER_GRAV_TONS_PER_CREW_HR = 2.29;  // anchor: 13 tons in 5.7 hrs
export const PAVER_ANCHOR_DIG_CY        = 12.2;
export const PAVER_ANCHOR_GRAV_TONS     = 13.0;
// Equipment multipliers on dig+gravel phases only
export const PAVER_EXCAV_MULT_SKID  = 1.8;
export const PAVER_EXCAV_MULT_HAND  = 7.0;

// Wall trench rates (own anchor — narrower, more precise)
export const WALL_DIG_CY_PER_CREW_HR    = 1.481;  // anchor: 125 LF / 6"+6" = 1 day
export const WALL_GRAV_TONS_PER_CREW_HR = 1.788;
export const WALL_ANCHOR_DIG_CY         = 6.37;
export const WALL_ANCHOR_GRAV_TONS      = 10.19;
export const WALL_TRENCH_WIDTH_FT       = 2.5;
export const WALL_EXCAV_MULT_SKID       = 2.78;   // 125/45 LF/day
export const WALL_EXCAV_MULT_HAND       = 5.0;    // updated from 4.17 — confirmed 6/2026

// Wall BASE install multipliers (separate from trench — compaction work, less machine-sensitive)
export const WALL_BASE_MULT_SKID        = 1.2;
export const WALL_BASE_MULT_HAND        = 3.5;

// ExcavGrade multipliers (grade + deep modes unified)
export const GRADE_EQUIP_MULT_SKID      = 2.2;
export const GRADE_EQUIP_MULT_HAND      = 6.5;

// French drain equipment multipliers (relative to full setup baseline)
export const FRENCH_EQUIP_MULT_SKID     = 3.2;
export const FRENCH_EQUIP_MULT_HAND     = 5.0;

// Stones install equipment multipliers (moving + placing bulk material)
export const STONES_INSTALL_MULT_SKID   = 1.6;
export const STONES_INSTALL_MULT_HAND   = 4.0;

// Sod lay equipment multiplier (mini skid moves pallets — excav irrelevant for sod)
export const SOD_LAY_MULT_NO_SKID       = 1.35;  // no mini skid — wheelbarrow pallets instead

// Delivery & disposal defaults (editable per job)
export const DIRT_CY_PER_TRUCK   = 4;
export const DIRT_TRUCK_COST     = 200;
export const STONE_TONS_PER_LOAD = 5;
export const STONE_LOAD_COST     = 100;
export const MULCH_CY_PER_LOAD   = 10;
export const MULCH_LOAD_COST     = 75;

// ─── PAVER PHASES (anchor: 400 SF, full setup, 9" dig / 6" gravel) ────────────
export const PAVER_BASE_SF    = 400;
export const PAVER_DIG_IN     = 9;
export const PAVER_GRAV_IN    = 6;
export const PAVER_DIG_SPLIT  = 0.43;
export const PAVER_GRAV_SPLIT = 0.57;
// Phase hours at anchor (full setup, 3-man) — calibrated 6/2026
export const PAVER_EXCAV_HRS  = 4.0;   // anchor: 400 SF, 9" dig, full setup
export const PAVER_GRAV_HRS   = 4.5;   // anchor: 400 SF, 6" gravel, full setup
export const PAVER_LAY_HRS    = 7.5;   // anchor: 400 SF, 3-man crew — updated 6/2026
export const PAVER_CUT_HRS    = 1.0;   // base × complexity mult
export const PAVER_EDGE_HRS_PER_LF = 0.03;
export const PAVER_POLY_HRS   = 1.67;
export const PAVER_EDGE_DEFAULT_LF_PER_SF = 0.125;  // 50 LF / 400 SF
// Scale exponents
export const N_EQUIP   = 0.841;  // excav + gravel phases
export const N_HAND    = 0.920;  // lay, cut, poly
export const N_LINEAR  = 1.000;  // edge restraint (true linear by LF)
// Equipment multipliers (excav+gravel only — lay/cut/edge/poly unaffected)
export const PAVER_MULT_SKID = 1.8;
export const PAVER_MULT_HAND = 7.0;
// Edge restraint material
export const EDGE_BAG_COST   = 12;    // $10 concrete + $2 fiber
export const EDGE_LF_PER_BAG = 10;
// Cut complexity
export const CUT_MULTS = [
  {id:"simple",      label:"Straight / Simple",  sub:"Few cuts",               mult:1.00},
  {id:"moderate",    label:"Moderate",            sub:"Some curves",             mult:1.25},
  {id:"complex",     label:"Complex",             sub:"Radius curves",           mult:1.50},
  {id:"very_complex",label:"Very Complex",        sub:"Full radius / intricate", mult:1.80},
];
// Fabric
export const FABRIC_WOVEN_ROLL_SF   = 1800;  // 6ft × 300ft roll
export const FABRIC_WOVEN_COST      = 285;   // $285/roll
export const FABRIC_PATIO_OVERAGE   = 1.30;  // 30% overage on SF needed
export const FABRIC_WALL_LF_COST    = 0.95;  // $285/300 LF = $0.95/LF (straight run, no waste)
export const FABRIC_WALL_ROLL_LF    = 300;
export const FABRIC_WALL_OVERAGE    = 1.10;
export const FABRIC_NONWOVEN_ROLL_LF = 250;  // for French drain
export const FABRIC_NONWOVEN_COST   = 300;
export const FABRIC_NONWOVEN_PER_LF = 1.20;
export const FABRIC_WOVEN_PER_SF    = 0.158; // $285/1800 SF

// ─── WALL RATES ───────────────────────────────────────────────────────────────
export const WALL_FIRST_COURSE_HRS_PER_LF  = 0.161;  // 62 LF/day
export const WALL_STACK_HRS_PER_LF_PER_CRS = 0.055;
// Cap rates (crew-min per LF)
export const CAP_STRAIGHT_FULLNOSE_MIN_PER_LF  = 0.50;
export const CAP_STRAIGHT_STANDARD_MIN_PER_LF  = 0.67;
export const CAP_CURVED_FULLNOSE_MIN_PER_LF    = 2.50;
export const CAP_CURVED_STANDARD_MIN_PER_LF    = 2.00;
// Block cutting (curved, both-sides-visible only)
export const WALL_BLOCK_LEN_IN     = 9;
export const WALL_BLOCKS_PER_LF    = 12/9;  // 1.333
export const WALL_CURVED_MIN_PER_BLOCK = 4.5;
// Adhesive
export const ADHESIVE_LF_PER_TUBE  = 15;
export const ADHESIVE_COST_PER_TUBE = 14;
// Wall block pricing
export const WALL_BLOCK_PRICE_SQFT = 17.50;
export const WALL_CAP_PRICE_LF     = 7.50;
export const WALL_BLOCK_OVERAGE    = 15;
export const WALL_CAP_OVERAGE      = 15;

// ─── STEPS ────────────────────────────────────────────────────────────────────
export const STEP_BLOCK_H_IN    = 6;
export const STEP_BLOCK_D_IN    = 10;
export const STEP_TREAD_D_IN    = 12;
export const STEP_LF_PER_DAY    = 60;
export const STEP_CAP_HRS_FLAT  = 1.5;
export const STEP_PAVER_CUT_STD = 1.5;
export const STEP_PAVER_CUT_RAD = 3.0;
export const STEP_BLOCK_OVERAGE = 15;
export const STEP_CAP_OVERAGE   = 25;
export const STEP_TYPES = [
  {id:"standard",   label:"Standard",     sub:"One direction, fixed width"},
  {id:"wraparound", label:"Wraparound",   sub:"3 sides, narrows each course"},
  {id:"radius",     label:"Radius/Curved",sub:"Curved face"},
];
export const TREAD_TYPES = [
  {id:"wall_cap",  label:"Wall Block Caps",       matPerLf:7.50, flatPerTread:null, minPerTread:null},
  {id:"precast",   label:"Precast Concrete Tread", matPerLf:null, flatPerTread:105,  minPerTread:20},
  {id:"bluestone", label:'2" Thermal Bluestone',   matPerLf:25,   flatPerTread:null, minPerTread:20},
];

// ─── DRAINAGE ─────────────────────────────────────────────────────────────────
export const FRENCH_DRAIN_STONE_PER_TON = 60;   // #57 or similar drainage stone $60/ton
export const FRENCH_TOPSOIL_PER_CY      = 35;   // topsoil for backfill cover $35/CY
export const FRENCH_SOD_LAY_HRS_PER_SF  = 0.00125; // crew-hrs/SF for sod over trench
export const FRENCH_FINISH_SOD_CREW_HRS_PER_LF  = 0.01;   // 100 LF/crew-hr (hand cut strips)
export const FRENCH_FINISH_SEED_CREW_HRS_PER_LF = 0.00333; // 100 LF in 20 min crew
export const FRENCH_FINISH_TOPSOIL_MAN_HRS_PER_CY = 1.0;  // 1 man-hr/CY hand spread
export const FRENCH_FINISH_TOPSOIL_PRICE_CY     = 35;
export const FRENCH_FINISH_SOD_PALLET_PRICE     = 159;     // 500 SF pallet
export const FRENCH_FINISH_SEED_PRICE_PER_BAG   = 150;     // 50 lb bag
export const FRENCH_FINISH_SEED_SF_PER_BAG      = 2000;
export const FRENCH_FINISH_STRAW_PRICE_PER_BALE = 14;
export const FRENCH_FINISH_STRAW_SF_PER_BALE    = 500;
export const FRENCH_LF_PER_DAY_FULL = 100;
export const FRENCH_LF_PER_DAY_HAND = 30;
export const FRENCH_TRENCH_W        = 1.0;   // ft
export const FRENCH_TRENCH_D        = 1.0;   // ft
export const FRENCH_GRADE_GAP_IN    = 3;
export const FRENCH_STONE_TONS_PER_LF_SINGLE = 0.039;  // single 4" pipe — ~1ft wide × 1ft deep trench
export const FRENCH_STONE_TONS_PER_LF_DUAL   = 0.034;  // dual 4" pipe — pipes displace some stone volume
export const DOWNSPOUT_LF_PER_DAY_EXCAV = 200;
export const DOWNSPOUT_LF_PER_DAY_HAND  = 60;
export const DOWNSPOUT_HOOKUP_MAN_HRS   = 1.0;
export const CHANNEL_HRS_PER_LF         = 0.15;
export const DISCHARGE_OPTIONS = [
  {id:"popup",    label:"Pop-up emitter",          sub:"In yard, surface discharge"},
  {id:"culvert",  label:"Tie into culvert",         sub:"Connect to existing pipe"},
  {id:"daylight", label:"Open daylight",            sub:"River stone surround at exit"},
  {id:"custom",   label:"Custom discharge route",   sub:"Manual description"},
];

// ─── SOD ──────────────────────────────────────────────────────────────────────
export const SOD_LAY_SF_PER_CREW_HR = 800;   // 2400 SF in 3 crew-hrs
export const SOD_PREP_HRS_PER_SF    = 0.0004;
export const SOD_PALLET_500_COST    = 159;
export const SOD_PALLET_600_COST    = 179;

// ─── GRADING & EXCAVATION ─────────────────────────────────────────────────────
export const GRADE_HRS_PER_CY_HAUL   = 0.556;  // material from front/street
export const GRADE_HRS_PER_CY_ONSITE = 0.35;   // dropped right at work area
export const SPREAD_MAN_HRS_PER_CY   = 1.0;    // topsoil and fill dirt spread rate (1 man-hr/CY)
// Sod cut rates (SF/hr)
export const SOD_CUT = {
  full: {1:800, 2:550},
  skid: {1:500, 2:300},
  hand: {1:250, 2:150},
};
// Deep excav multipliers (paver rates × mult)
export const DEEP_EXCAV_MULT_SKID = 2.2;   // confirmed 6/2026 — unified with grade mode
export const DEEP_EXCAV_MULT_HAND = 6.5;   // confirmed 6/2026

// ─── EDGING ───────────────────────────────────────────────────────────────────
export const EDGING_TYPES = [
  {id:"steel",           label:"Steel Edging",         clientPerLf:12,  sub:"All-in installed"},
  {id:"curb_straight",   label:"Curbstone — Straight", clientPerLf:35,  sub:"6\" trench, fiber concrete"},
  {id:"curb_curved",     label:"Curbstone — Curved",   clientPerLf:50,  sub:"Cuts required"},
  {id:"bed_edge_shovel", label:"Bed Edge (shovel)",     lfPerManHr:60,   sub:"Labor only, price by LF"},
];

// ─── PLANTS ───────────────────────────────────────────────────────────────────
export const PLANT_MARKUP_PCT      = 20;
export const PLANT_CONTINGENCY_PCT = 25;
export const COMPOST_PRICE_CY      = 35;
export const COMPOST_SCOOPS_PER_CY = 27;
export const FERT_PRICE_PER_BAG    = 20;
export const FERT_HANDFULS_PER_BAG = 40;
export const TREE_STAKE_COST       = 10;
export const TREE_STRAP_COST       = 5;
export const PLANT_TYPES = [
  {id:"1gal_perenial",  label:"1 Gal — Perennials",        matCost:15,  minPerPerson:10, compost:1, fert:1},
  {id:"1gal_orngrass",  label:"1 Gal — Ornamental Grass",  matCost:15,  minPerPerson:10, compost:1, fert:1},
  {id:"3gal_perennial", label:"3 Gal — Perennials",        matCost:25,  minPerPerson:17, compost:2, fert:2},
  {id:"3gal_flowering", label:"3 Gal — Flowering Shrubs",  matCost:35,  minPerPerson:17, compost:2, fert:2},
  {id:"3gal_evergreen", label:"3 Gal — Evergreen Shrubs",  matCost:45,  minPerPerson:17, compost:2, fert:2},
  {id:"3gal_premium",   label:"3 Gal — Premium Shrubs",    matCost:75,  minPerPerson:17, compost:2, fert:2},
  {id:"3gal_orngrass",  label:"3 Gal — Ornamental Grass",  matCost:30,  minPerPerson:15, compost:2, fert:2},
  {id:"5gal_flowering", label:"5 Gal — Flowering Shrubs",  matCost:65,  minPerPerson:20, compost:3, fert:3},
  {id:"5gal_evergreen", label:"5 Gal — Evergreen Shrubs",  matCost:65,  minPerPerson:20, compost:3, fert:3},
  {id:"15gal_tree",     label:"15 Gal — Ornamental Tree",  matCost:250, minPerPerson:45, compost:4, fert:4},
  {id:"15gal_flowering",label:"15 Gal — Flowering Tree",   matCost:250, minPerPerson:45, compost:4, fert:4},
  {id:"15gal_evergreen",label:"15 Gal — Evergreen Tree",   matCost:250, minPerPerson:45, compost:4, fert:4},
  {id:"bb_tree",        label:"B&B — Large Tree",          matCost:300, minPerCrew:60,   compost:5, fert:5, needsStake:true, needsSkid:true},
];

// ─── LANDSCAPE BEDS ───────────────────────────────────────────────────────────
export const MULCH_DEPTH_IN             = 2;
export const MULCH_OVERAGE_PCT          = 10;
export const MULCH_PRICE_CY             = 35;
export const MULCH_INSTALL_MAN_HR_CY    = 1.0;
export const MULCH_CLEANUP_MAN_HR_CY    = 0.63;
export const SNAPSHOT_SQFT_PER_CAN      = 1000;
export const SNAPSHOT_COST_PER_CAN      = 40;
export const SNAPSHOT_MAN_HR_PER_CAN    = 0.5;

// ─── IRRIGATION ───────────────────────────────────────────────────────────────
export const IRR_HRS_PER_ZONE_MACHINE   = 5;
export const IRR_HRS_PER_ZONE_HAND      = 8;
export const IRR_VALVE_COST             = 20;
export const IRR_HEAD_COST              = 15;
export const IRR_VALVE_BOX_COST         = 42;
export const IRR_POLY_PIPE_PER_LF       = 0.30;
export const IRR_FITTINGS = [
  {id:"small",  label:"Small",  sub:"1–3 zones",  cost:150},
  {id:"medium", label:"Medium", sub:"4–7 zones",  cost:300},
  {id:"large",  label:"Large",  sub:"8+ zones",   cost:500},
];

// ─── LIGHTING ─────────────────────────────────────────────────────────────────
export const LIGHT_CREW_SIZE   = 2;
export const LIGHT_MAN_HR_RATE = 100;  // $100/man-hr for 2-man crew
export const LIGHT_FIXTURES = [
  {id:"undercap",   label:"Under-Cap Light",    matCost:75,  manHrs:0.75},
  {id:"nail_path",  label:"Nail / Path Light",  matCost:170, manHrs:0.33},
  {id:"liv_low",    label:"LIV Low Path Light", matCost:120, manHrs:0.33},
  {id:"uplight_house",label:"House Uplight",   matCost:80,  manHrs:0.33},
  {id:"mini_tree",  label:"Mini Tree Uplight",  matCost:60,  manHrs:0.33},
  {id:"transformer",label:"Transformer",        matCost:200, manHrs:1.50},
];
export const WIRE_ALLOTMENTS = [
  {id:"small",  label:"Small",  sub:"~100 ft",      manHrs:4,  wireFt:100},
  {id:"medium", label:"Medium", sub:"~200 ft",      manHrs:8,  wireFt:200},
  {id:"large",  label:"Large",  sub:"Full 500ft roll",manHrs:15, wireFt:500},
];
export const LV_WIRE_PER_LF         = 0.58;   // $290/500ft roll
export const GROOVE_CUT_LF_PER_HR   = 60;     // 1 LF/min angle grinder

// ─── STONES & GRAVEL ──────────────────────────────────────────────────────────
export const STONE_TYPES = [
  {id:"pea_3q",    label:"Pea Gravel / 3/4\" River Rock", tonsPerManHr:0.85, pricePerTon:80},
  {id:"one_three", label:"1-3\" Delaware River Rock",      tonsPerManHr:0.67, pricePerTon:90},
  {id:"five_eight",label:"5-8\" Delaware River Rock",      tonsPerManHr:0.50, pricePerTon:95},
  {id:"57_stone",  label:"#57 Stone",                      tonsPerManHr:0.85, pricePerTon:60},
  {id:"8_stone",   label:"#8 Stone",                       tonsPerManHr:0.85, pricePerTon:65},
  {id:"pea_gravel",label:"Pea Gravel",                     tonsPerManHr:0.85, pricePerTon:80},
];
export const STEP_STONE_PLACE_MIN = 18;  // flat per piece
export const STEP_STONE_LABOR_PER_PIECE = 10;  // $10/piece labor charge
export const BOULDER_PRICE_EACH   = 200;

// ─── MATERIAL PRICES (editable in Settings) ───────────────────────────────────
export const MAT_PRICES = {
  poly_sand_per_bag:      40,
  paver_standard_field:   5.00,
  paver_standard_border:  4.75,
  paver_mid_field:        6.00,
  paver_mid_border:       5.50,
  paver_premium_field:    7.00,
  paver_premium_border:   6.25,
  crushed_concrete:       45,
  cr6:                    55,
  stone_57:               60,
  chip_stone:             65,
  wall_block_per_sqft:    17.50,
  wall_cap_per_lf:        7.50,
  geogrid_per_lf:         2.40,
  drain_corrugated_per_lf: 1.50,
  drain_pipe_per_lf:      2.50,
  drain_sdr35_per_lf:     3.00,
  popup_emitter:          20,
  fitting:                11,
  channel_drain_per_lf:   18,
  topsoil_per_cy:         35,
  fill_dirt_per_cy:       20,
  sod_500sf_pallet:       159,
  sod_600sf_pallet:       179,
  mulch_per_cy:           35,
  precast_tread:          105,
  bluestone_tread_per_lf: 25,
  adhesive_per_tube:      14,
  transformer:            200,
};

// ─── PAVER TIERS ──────────────────────────────────────────────────────────────
export const PAVER_TIERS = [
  {id:"standard", label:"Standard",  sub:"Cambridge, Nicolock, EP Henry", fieldPrice:5.00, borderPrice:4.75},
  {id:"mid",      label:"Mid",       sub:"Unilock",                        fieldPrice:6.00, borderPrice:5.50},
  {id:"premium",  label:"Premium",   sub:"Techo-Bloc",                     fieldPrice:7.00, borderPrice:6.25},
];
export const BORDER_TYPE = [
  {id:"none",   label:"No Border",     mult:0},
  {id:"single", label:"Single Course", mult:1.0},
  {id:"double", label:"Double Course", mult:1.15},
];
export const POLY_SAND_OPTIONS = [
  {id:"standard", label:"Standard",  covPerBag:70},
  {id:"alliance", label:"Alliance+", covPerBag:60},
  {id:"techniseal",label:"Techniseal",covPerBag:45},
];
export const CHIP_STONE_PRICE   = 65;
export const TONS_PER_DELIVERY  = 20;
export const TRUCK_CAP_CY       = 10;
export const BASE_FIELD_PRICE   = 5.00;
export const BASE_BORDER_PRICE  = 4.75;

// ─── PRESETS (Quick-add items) ────────────────────────────────────────────────
export const CONTINGENCY_NOTE = "This item is subject to a price adjustment of +/-15% based on final supplier and labor pricing at time of installation.";
export const PRESET_ITEMS = [
  {id:"boulder",      label:"Boulder Placement",    icon:"🪨", isEstimate:false, hasQty:true,  unitPrice:200,
   description:(qty)=>`Supply and placement of ${qty} decorative boulder${qty>1?"s":""}.\n\nIncludes:\n- Supply and delivery\n- Placement per design\n- Final positioning and setting`},
  {id:"fire_pit",     label:"Built-In Fire Pit",    icon:"🔥", isEstimate:false, price:2000,
   description:()=>`Built-in block fire pit installation.\n\nIncludes:\n- Block surround construction\n- Metal fire ring insert\n- Coping caps\n- Integration with surrounding pavers\n- Cleanup`},
  {id:"fireplace",    label:"Outdoor Fireplace",    icon:"🏠", isEstimate:true,  price:12000,
   description:()=>`Custom outdoor masonry fireplace construction.\n\nIncludes:\n- Block/masonry fireplace construction\n- Firebox and flue\n- Cap and mantle installation\n- Integration with surrounding hardscape\n\n*${CONTINGENCY_NOTE}`},
  {id:"pergola",      label:"Pergola",              icon:"🌿", isEstimate:true,  price:10000,
   description:()=>`Supply and installation of pergola structure.\n\nIncludes:\n- Post installation and anchoring\n- Beam and rafter installation\n- Final assembly and cleanup\n\n*${CONTINGENCY_NOTE}`},
  {id:"pillar",       label:"Pillars",              icon:"🏛️", isEstimate:true,  hasQty:true, unitPrice:1800,
   description:(qty)=>`Supply and installation of (${qty}) hardscape pillar${qty>1?"s":""}.\n\nIncludes:\n- Block pillar construction\n- Cap installation\n- Integration with surrounding hardscape\n\n*${CONTINGENCY_NOTE}`},
  {id:"outdoor_kitchen", label:"Outdoor Kitchen",  icon:"🍳", isEstimate:true, hasTiers:true,
   tiers:[
     {label:"Small — Grill Island",    sub:"Grill, granite counter, block frame, cabinet",          price:10000},
     {label:"Mid — Full Setup",        sub:"Above + refrigerator, expanded sqft, electric",          price:20000},
     {label:"Large — Full Kitchen",    sub:"Seating area, custom countertops, sink",                 price:30000},
     {label:"Full Shebang",            sub:"Large grill, smoker, sink, fridge, custom counter",      price:40000},
   ],
   description:(tier)=>`${tier.label} outdoor kitchen installation.\n\nIncludes:\n- Block frame construction\n- Countertop installation\n- Appliance installation per configuration\n- Electrical connections\n- Cleanup\n\n*${CONTINGENCY_NOTE}`},
  {id:"water_feature", label:"Water Feature / Pond",icon:"💧", isEstimate:true, hasTiers:true,
   tiers:[
     {label:"Pondless Waterfall",       sub:"Small accent, no fish",              price:4500},
     {label:"Small Ecosystem Pond",     sub:"Fish-capable, small waterfall",      price:15000},
     {label:"Medium Pond + Waterfall",  sub:"Nice sized pond, fish",             price:32500},
     {label:"Large Pond + Waterfall",   sub:"Large waterfall, substantial pond", price:50000},
     {label:"Grand Ecosystem",          sub:"Full shebang — go all in",          price:100000},
   ],
   description:(tier)=>`${tier.label}.\n\nIncludes:\n- Excavation and preparation\n- Liner and underlayment\n- Pump and filtration system\n- Rock and gravel placement\n- System testing\n- Electrical connection\n- Cleanup\n\n*${CONTINGENCY_NOTE}`},
];

// ─── SCOPE TYPES ──────────────────────────────────────────────────────────────
export const SCOPE_TYPES = [
  {id:"paver",      label:"Paver Installation",    icon:"🧱"},
  {id:"wall",       label:"Wall / Raised Patio",   icon:"🪨"},
  {id:"steps",      label:"Steps",                 icon:"🪜"},
  {id:"drain",      label:"Drainage",              icon:"💧"},
  {id:"excav_grade",label:"Excavation & Grading",  icon:"⛏️"},
  {id:"sod",        label:"Sod Installation",      icon:"🟩"},
  {id:"bed",        label:"Landscape Beds",        icon:"🍂"},
  {id:"plants",     label:"Plants",                icon:"🌿"},
  {id:"stones",     label:"Stones & Gravel",       icon:"⬛"},
  {id:"edging",     label:"Edging",                icon:"📐"},
  {id:"irrigation", label:"Irrigation",            icon:"💦"},
  {id:"lighting",   label:"Lighting",              icon:"💡"},
  {id:"site_repair",label:"Site Repair",           icon:"🌱"},
  {id:"clearout",   label:"Landscape Clearout",    icon:"🌿"},
  {id:"staging",    label:"Staging & Access",      icon:"🚧"},
  {id:"presets",    label:"Quick Presets",         icon:"⚡"},
  {id:"mob",        label:"Mobilization & Setup",  icon:"🚚"},
  {id:"demo",       label:"Demo",                  icon:"🔨"},
  {id:"custom",     label:"Custom Line Item",      icon:"✏️"},
];
