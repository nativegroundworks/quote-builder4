// ─── NATIVE GROUNDWORKS — CALC ENGINE ────────────────────────────────────────
import {
  HOURS_PER_DAY, CREW_OPTIONS, ECONOMY_N,
  OVERAGE, FLUFF, CY_TO_TONS,
  DIRT_CY_PER_TRUCK, DIRT_TRUCK_COST, STONE_TONS_PER_LOAD, STONE_LOAD_COST,
  PAVER_DIG_CY_PER_CREW_HR, PAVER_GRAV_TONS_PER_CREW_HR,
  PAVER_ANCHOR_DIG_CY, PAVER_ANCHOR_GRAV_TONS,
  PAVER_EXCAV_MULT_SKID, PAVER_EXCAV_MULT_HAND,
  WALL_DIG_CY_PER_CREW_HR, WALL_GRAV_TONS_PER_CREW_HR,
  WALL_ANCHOR_DIG_CY, WALL_ANCHOR_GRAV_TONS,
  WALL_EXCAV_MULT_SKID, WALL_EXCAV_MULT_HAND, WALL_TRENCH_WIDTH_FT,
  WALL_BASE_MULT_SKID, WALL_BASE_MULT_HAND,
  GRADE_EQUIP_MULT_SKID, GRADE_EQUIP_MULT_HAND,
  FRENCH_EQUIP_MULT_SKID, FRENCH_EQUIP_MULT_HAND,
  STONES_INSTALL_MULT_SKID, STONES_INSTALL_MULT_HAND,
  SOD_LAY_MULT_NO_SKID,
  PAVER_BASE_SF, PAVER_DIG_IN, PAVER_GRAV_IN,
  PAVER_EXCAV_HRS, PAVER_GRAV_HRS, PAVER_LAY_HRS, PAVER_CUT_HRS,
  PAVER_EDGE_HRS_PER_LF, PAVER_POLY_HRS, PAVER_EDGE_DEFAULT_LF_PER_SF,
  N_EQUIP, N_HAND, N_LINEAR,
  PAVER_MULT_SKID, PAVER_MULT_HAND,
  EDGE_BAG_COST, EDGE_LF_PER_BAG,
  CUT_MULTS,
  FABRIC_WOVEN_ROLL_SF, FABRIC_WOVEN_COST, FABRIC_PATIO_OVERAGE,
  FABRIC_WALL_ROLL_LF, FABRIC_WALL_OVERAGE, FABRIC_WALL_LF_COST,
  FABRIC_NONWOVEN_PER_LF,
  CHIP_STONE_PRICE, POLY_SAND_OPTIONS, PAVER_TIERS, BORDER_TYPE,
  WALL_FIRST_COURSE_HRS_PER_LF, WALL_STACK_HRS_PER_LF_PER_CRS,
  CAP_STRAIGHT_FULLNOSE_MIN_PER_LF, CAP_STRAIGHT_STANDARD_MIN_PER_LF,
  CAP_CURVED_FULLNOSE_MIN_PER_LF, CAP_CURVED_STANDARD_MIN_PER_LF,
  WALL_BLOCKS_PER_LF, WALL_CURVED_MIN_PER_BLOCK,
  ADHESIVE_LF_PER_TUBE, ADHESIVE_COST_PER_TUBE,
  WALL_BLOCK_PRICE_SQFT, WALL_CAP_PRICE_LF, WALL_BLOCK_OVERAGE, WALL_CAP_OVERAGE,
  STEP_BLOCK_H_IN, STEP_BLOCK_D_IN, STEP_LF_PER_DAY,
  STEP_CAP_HRS_FLAT, STEP_PAVER_CUT_STD, STEP_PAVER_CUT_RAD,
  STEP_BLOCK_OVERAGE, STEP_CAP_OVERAGE, TREAD_TYPES,
  FRENCH_LF_PER_DAY_FULL, FRENCH_LF_PER_DAY_HAND,
  FRENCH_TRENCH_W, FRENCH_TRENCH_D, FRENCH_GRADE_GAP_IN,
  FRENCH_STONE_TONS_PER_LF_SINGLE, FRENCH_STONE_TONS_PER_LF_DUAL,
  FRENCH_DRAIN_STONE_PER_TON, FRENCH_TOPSOIL_PER_CY,
  DOWNSPOUT_LF_PER_DAY_EXCAV, DOWNSPOUT_LF_PER_DAY_HAND, DOWNSPOUT_HOOKUP_MAN_HRS,
  CHANNEL_HRS_PER_LF,
  SOD_LAY_SF_PER_CREW_HR, SOD_PREP_HRS_PER_SF,
  GRADE_HRS_PER_CY_HAUL, GRADE_HRS_PER_CY_ONSITE, SPREAD_MAN_HRS_PER_CY,
  MAT_PRICES, DEFAULT_MARKUP, STONE_TYPES,
  STEP_STONE_PLACE_MIN, STEP_STONE_LABOR_PER_PIECE,
} from './constants.js';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
export const fmt  = v => "$" + Math.round(v||0).toLocaleString();
export const fmtD = (v,d=1) => (+(v||0)).toFixed(d);

export function applyMarkup(cost, pct) {
  return cost * (1 + (parseFloat(pct)||0)/100);
}

function getCrew(size) {
  return CREW_OPTIONS.find(c=>c.size===size) || CREW_OPTIONS[1];
}

// ─── EXCAVATION HELPERS ───────────────────────────────────────────────────────
export function calcExcavPhase(netCY, anchorCY, anchorHrs, mult) {
  const scale = (netCY / anchorCY) ** ECONOMY_N;
  return parseFloat((anchorHrs * scale * mult).toFixed(2));
}

export function calcGravPhase(tons, anchorTons, anchorHrs, mult) {
  const scale = (tons / anchorTons) ** ECONOMY_N;
  return parseFloat((anchorHrs * scale * mult).toFixed(2));
}

export function calcDirtOut(netCY) {
  const loose = netCY * FLUFF;
  const trucks = Math.ceil(loose / DIRT_CY_PER_TRUCK);
  return {loose, trucks, cost: trucks * DIRT_TRUCK_COST};
}

export function calcStoneIn(tons) {
  const loads = Math.ceil(tons / STONE_TONS_PER_LOAD);
  return {loads, cost: loads * STONE_LOAD_COST};
}

function equipMult(hasExcav, hasSkid, skidMult, handMult) {
  if (hasExcav || hasSkid) return (hasExcav) ? 1.0 : skidMult;
  return handMult;
}

// ─── PAVER CALC ───────────────────────────────────────────────────────────────
export function calcPaver(d) {
  const {
    useTotalSqft=false, totalSqft=0, fieldSqft=0, borderSqft=0, borderPct=10,
    digDepthIn=9, gravDepthIn=6,
    equipMode="full",
    edgeLf="", cutComplexity="simple",
    paverTier="standard", borderType="single",
    polySandOption="standard",
    crewSize=3, markupPct=DEFAULT_MARKUP,
    blockSpec="", borderSpec="",
    hrExcav=null, hrGrav=null, hrLay=null, hrCut=null, hrEdge=null, hrPoly=null,
    deliveryCost=0, disposalCost=0, rentals=[],
    // Material unit cost overrides
    ucField=null, ucBorder=null, ucGravel=null, ucChip=null, ucFabric=null, ucPoly=null, ucEdge=null,
    // Quantity overrides
    qtyField=null, qtyBorder=null, qtyGravel=null, qtyFabric=null, qtyPoly=null, qtyEdge=null,
  } = d;
  const hasExcavator = equipMode==="full";
  const hasMiniSkid  = equipMode==="full" || equipMode==="skid";

  let fieldSF = parseFloat(fieldSqft)||0;
  let borderSF = parseFloat(borderSqft)||0;
  if (useTotalSqft) {
    const tot = parseFloat(totalSqft)||0;
    borderSF = Math.round(tot*(parseFloat(borderPct)||10)/100);
    fieldSF = tot - borderSF;
  }
  const totSF = fieldSF + borderSF;
  if (!totSF) return null;

  const sfOvg = totSF * OVERAGE;
  const crew = getCrew(crewSize);
  const mult = equipMult(hasExcavator, hasMiniSkid, PAVER_MULT_SKID, PAVER_MULT_HAND);

  // Excavation
  const digDepth = parseFloat(digDepthIn)||9;
  const gravDepth = parseFloat(gravDepthIn)||6;
  const netDigCY   = (sfOvg * digDepth/12) / 27;
  const netGravCY  = (sfOvg * gravDepth/12) / 27;
  const gravTons   = netGravCY * CY_TO_TONS;
  const dirtOut    = calcDirtOut(netDigCY);
  const stoneIn    = calcStoneIn(gravTons);

  // Phase hours
  const estHrExcav = calcExcavPhase(netDigCY, PAVER_ANCHOR_DIG_CY, PAVER_EXCAV_HRS, mult);
  const estHrGrav  = calcGravPhase(gravTons, PAVER_ANCHOR_GRAV_TONS, PAVER_GRAV_HRS, mult);
  const scaleLay   = (sfOvg/PAVER_BASE_SF/OVERAGE)**N_HAND;
  const estHrLay   = parseFloat((PAVER_LAY_HRS * scaleLay).toFixed(2));
  const cutMult    = (CUT_MULTS.find(c=>c.id===cutComplexity)||{mult:1}).mult;
  const estHrCut   = parseFloat((PAVER_CUT_HRS * scaleLay * cutMult).toFixed(2));
  const edgeLfNum  = parseFloat(edgeLf)||Math.round(totSF*PAVER_EDGE_DEFAULT_LF_PER_SF);
  const estHrEdge  = parseFloat((edgeLfNum * PAVER_EDGE_HRS_PER_LF).toFixed(2));
  const estHrPoly  = parseFloat((PAVER_POLY_HRS * scaleLay).toFixed(2));

  const actHrExcav = hrExcav!==null ? +hrExcav : estHrExcav;
  const actHrGrav  = hrGrav!==null  ? +hrGrav  : estHrGrav;
  const actHrLay   = hrLay!==null   ? +hrLay   : estHrLay;
  const actHrCut   = hrCut!==null   ? +hrCut   : estHrCut;
  const actHrEdge  = hrEdge!==null  ? +hrEdge  : estHrEdge;
  const actHrPoly  = hrPoly!==null  ? +hrPoly  : estHrPoly;

  const totCrewHrs = actHrExcav+actHrGrav+actHrLay+actHrCut+actHrEdge+actHrPoly;
  const laborCost  = totCrewHrs * crewSize * crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  // Materials — use override unit costs/quantities when provided, otherwise defaults
  const tier   = PAVER_TIERS.find(t=>t.id===paverTier)||PAVER_TIERS[0];
  const bord   = BORDER_TYPE.find(b=>b.id===borderType)||BORDER_TYPE[1];
  const poly   = POLY_SAND_OPTIONS.find(o=>o.id===polySandOption)||POLY_SAND_OPTIONS[0];
  const ovgP=(1+(parseFloat(d.ovgPaver)||10)/100);
  const ovgB=(1+(parseFloat(d.ovgBorder)||10)/100);
  const ovgG=(1+(parseFloat(d.ovgGravel)||10)/100);
  const ovgF=(1+(parseFloat(d.ovgFabric)||10)/100);

  // Field pavers
  const defFieldPrice = tier.fieldPrice;
  const fieldPrice    = ucField!==null && ucField!=="" ? parseFloat(ucField) : defFieldPrice;
  const fieldSFOrder  = qtyField!==null && qtyField!=="" ? parseFloat(qtyField) : fieldSF*ovgP;
  const paverFieldCost = fieldSFOrder * fieldPrice;

  // Border pavers
  const defBorderPrice = tier.borderPrice * (bord.mult||1);
  const borderPrice    = ucBorder!==null && ucBorder!=="" ? parseFloat(ucBorder) : defBorderPrice;
  const borderSFOrder  = qtyBorder!==null && qtyBorder!=="" ? parseFloat(qtyBorder) : borderSF*ovgB;
  const paverBorderCost = borderSFOrder * borderPrice;
  const paverCost = paverFieldCost + paverBorderCost;

  // Chip stone
  const chipTons      = (sfOvg*(1/12))/27*CY_TO_TONS;
  const defChipPrice  = CHIP_STONE_PRICE;
  const chipPrice     = ucChip!==null && ucChip!=="" ? parseFloat(ucChip) : defChipPrice;
  const chipCost      = chipTons * chipPrice;

  // Gravel base
  const defGravPrice  = MAT_PRICES.cr6||55;
  const gravPrice     = ucGravel!==null && ucGravel!=="" ? parseFloat(ucGravel) : defGravPrice;
  const gravTonsOvg   = qtyGravel!==null && qtyGravel!=="" ? parseFloat(qtyGravel) : gravTons*ovgG;
  const gravCost      = gravTonsOvg * gravPrice;

  // Fabric
  const fabricSFCalc  = totSF * ovgF * FABRIC_PATIO_OVERAGE;
  const fabricSFOrder = qtyFabric!==null && qtyFabric!=="" ? parseFloat(qtyFabric) : fabricSFCalc;
  const fabricRolls   = fabricSFOrder / FABRIC_WOVEN_ROLL_SF;
  const defFabricPrice = FABRIC_WOVEN_COST;
  const fabricPricePerRoll = ucFabric!==null && ucFabric!=="" ? parseFloat(ucFabric) : defFabricPrice;
  const fabricCost    = fabricRolls * fabricPricePerRoll;

  // Poly sand
  const polyBagsCalc  = Math.ceil(totSF/poly.covPerBag*1.05);
  const polyBags      = qtyPoly!==null && qtyPoly!=="" ? parseInt(qtyPoly) : polyBagsCalc;
  const defPolyPrice  = MAT_PRICES.poly_sand_per_bag||40;
  const polyPrice     = ucPoly!==null && ucPoly!=="" ? parseFloat(ucPoly) : defPolyPrice;
  const polyCost      = polyBags * polyPrice;

  // Edge restraint
  const edgeBagsCalc  = Math.ceil(edgeLfNum/EDGE_LF_PER_BAG);
  const edgeBags      = qtyEdge!==null && qtyEdge!=="" ? parseInt(qtyEdge) : edgeBagsCalc;
  const defEdgePrice  = EDGE_BAG_COST;
  const edgePrice     = ucEdge!==null && ucEdge!=="" ? parseFloat(ucEdge) : defEdgePrice;
  const edgeCost      = edgeBags * edgePrice;

  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawLabor   = laborCost;
  const rawMatl    = paverCost+chipCost+gravCost+fabricCost+polyCost+edgeCost;
  const rawDeliv   = dirtOut.cost + stoneIn.cost + (+deliveryCost||0) + (+disposalCost||0);
  const rawCost    = rawLabor + rawMatl + rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    fieldSF, borderSF, totSF, sfOvg, digDepth, gravDepth,
    netDigCY, gravTons, dirtOut, stoneIn, chipTons,
    estHrExcav, estHrGrav, estHrLay, estHrCut, estHrEdge, estHrPoly,
    actHrExcav, actHrGrav, actHrLay, actHrCut, actHrEdge, actHrPoly,
    totCrewHrs, laborCost, jobDays,
    // Material quantities (may be overridden)
    fieldSFOrder, borderSFOrder, gravTonsOvg, fabricSFOrder, fabricRolls, polyBags, edgeBags,
    // Material unit costs (may be overridden)
    fieldPrice, borderPrice, gravPrice, chipPrice, fabricPricePerRoll, polyPrice, edgePrice,
    // Default unit costs (for placeholder display)
    defFieldPrice, defBorderPrice, defGravPrice, defChipPrice, defFabricPrice:defFabricPrice, defPolyPrice, defEdgePrice,
    // Material costs
    paverCost, paverFieldCost, paverBorderCost, chipCost, gravCost, fabricCost, polyBags, polyCost,
    edgeLfNum, edgeBags, edgeCost,
    rawLabor, rawMatl, rawDeliv, rawCost, clientPrice, delivPrice,
    crew, tier, bord, mult,
    equipLabel: mult===1?"Full setup":mult===PAVER_MULT_SKID?"Skid only":"Hand only",
    equipMode: mult===1?"full":mult===PAVER_MULT_SKID?"skid":"hand",
  };
}

// ─── WALL CALC ────────────────────────────────────────────────────────────────
export function calcWall(d) {
  const {
    straightLf=0, curvedLf=0, numCourses=3,
    blockHeightIn=6,
    buriedCourses=1, baseDepthIn=8,
    wallType="retaining", capType="fullnose",
    includeCap=true, includeGeogrid=false, includeDrainPipe=false,
    equipMode="full",
    crewSize=3, markupPct=DEFAULT_MARKUP,
    blockSpec="", capSpec="",
    hrFirst=null, hrStack=null, hrCap=null, hrTrench=null, hrGrav=null,
    hrBackCutExcav=null, hrBackfill=null,
    deliveryCost=0, disposalCost=0, rentals=[],
    backCutFt=4,
    // Material unit cost overrides
    ucBlock=null, ucCap=null, ucGravel=null, ucAdhesive=null, ucFabric=null, ucGeogrid=null, ucBackfill=null,
    // Quantity overrides
    qtyBlock=null, qtyCap=null, qtyGravel=null, qtyBackfill=null,
  } = d;
  const hasExcavator = equipMode==="full";
  const hasMiniSkid  = equipMode==="full" || equipMode==="skid";

  const straightLF = parseFloat(straightLf)||0;
  const curvedLF   = parseFloat(curvedLf)||0;
  const totalLF    = straightLF + curvedLF;
  if (!totalLF) return null;

  const crew     = getCrew(crewSize);
  const courses  = parseInt(numCourses)||3;
  const blkH     = parseFloat(blockHeightIn)||6;
  const buried   = parseInt(buriedCourses)||1;
  const baseIn   = parseFloat(baseDepthIn)||8;
  const digDepthIn = (buried * blkH) + baseIn;
  const gravDepthIn = baseIn;

  // Trench excavation (CY/ton based)
  const trenchSF  = totalLF * WALL_TRENCH_WIDTH_FT * OVERAGE;
  const netDigCY  = (trenchSF * digDepthIn/12) / 27;
  const netGravCY = (trenchSF * gravDepthIn/12) / 27;
  const gravTons  = netGravCY * CY_TO_TONS;
  const dirtOut   = calcDirtOut(netDigCY);
  const stoneIn   = calcStoneIn(gravTons);
  const trenchMult = equipMult(hasExcavator, hasMiniSkid, WALL_EXCAV_MULT_SKID, WALL_EXCAV_MULT_HAND);
  const baseMult   = equipMult(hasExcavator, hasMiniSkid, WALL_BASE_MULT_SKID,  WALL_BASE_MULT_HAND);
  const estHrTrench   = calcExcavPhase(netDigCY,  WALL_ANCHOR_DIG_CY,   WALL_ANCHOR_DIG_CY/WALL_DIG_CY_PER_CREW_HR*0.43,    trenchMult);
  // Wall base: paver gravel rate × 1.25 (more precise, trench-constrained) with base-specific equip mult
  const wallBaseAnchorHrs = (WALL_ANCHOR_GRAV_TONS / PAVER_GRAV_TONS_PER_CREW_HR) * 1.25;
  const estHrGravWall = calcGravPhase(gravTons, WALL_ANCHOR_GRAV_TONS, wallBaseAnchorHrs * 0.57, baseMult);

  // Block work
  const estHrFirst = parseFloat((totalLF * WALL_FIRST_COURSE_HRS_PER_LF).toFixed(2));
  const stackCrs   = Math.max(0, courses-1);
  const estHrStack = parseFloat((totalLF * stackCrs * WALL_STACK_HRS_PER_LF_PER_CRS).toFixed(2));

  // Cap labor — straight and curved separately
  let estHrCap = 0;
  if (includeCap) {
    const sMin = capType==="fullnose" ? CAP_STRAIGHT_FULLNOSE_MIN_PER_LF : CAP_STRAIGHT_STANDARD_MIN_PER_LF;
    const cMin = capType==="fullnose" ? CAP_CURVED_FULLNOSE_MIN_PER_LF   : CAP_CURVED_STANDARD_MIN_PER_LF;
    estHrCap = parseFloat(((straightLF*sMin + curvedLF*cMin)/60).toFixed(2));
  }

  // Curved block cutting (only sitting wall where both sides visible)
  let curvedBlockHrs = 0;
  if (curvedLF > 0 && wallType==="sitting") {
    curvedBlockHrs = parseFloat((curvedLF * WALL_BLOCKS_PER_LF * courses * WALL_CURVED_MIN_PER_BLOCK/60).toFixed(2));
  }

  // Back cut excavation (retaining walls only)
  // Volume = wall height × back cut distance × total LF
  const wallHeightFt  = courses * (blkH/12);
  const backCutDist   = parseFloat(backCutFt)||4;
  const backCutNetCY  = wallType==="retaining" ? (totalLF * wallHeightFt * backCutDist) / 27 : 0;
  const backCutCY     = backCutNetCY * FLUFF;  // loose volume for trucks
  const backCutDirt   = wallType==="retaining" ? calcDirtOut(backCutNetCY) : {loose:0,trucks:0,cost:0};
  // #57 stone backfill fills the entire back cut zone
  const backfillTons  = wallType==="retaining" ? backCutNetCY * CY_TO_TONS * OVERAGE : 0;
  const backfillStone = wallType==="retaining" ? calcStoneIn(backfillTons) : {loads:0,cost:0};
  // backfillMatCost computed below with override support

  // Back cut labor: excavation hours + backfill placement hours
  // Excav: same logic as trench but for back cut volume
  const estHrBackCutExcav = backCutNetCY > 0
    ? calcExcavPhase(backCutNetCY, WALL_ANCHOR_DIG_CY, WALL_ANCHOR_DIG_CY/WALL_DIG_CY_PER_CREW_HR*0.43, trenchMult)
    : 0;
  const estHrBackfill = backfillTons > 0
    ? calcGravPhase(backfillTons, WALL_ANCHOR_GRAV_TONS, wallBaseAnchorHrs*0.57, baseMult)
    : 0;

  const actHrTrench       = hrTrench!==null       ? +hrTrench       : estHrTrench;
  const actHrGravW        = hrGrav!==null          ? +hrGrav         : estHrGravWall;
  const actHrFirst        = hrFirst!==null         ? +hrFirst        : estHrFirst;
  const actHrStack        = hrStack!==null         ? +hrStack        : estHrStack;
  const actHrCap          = hrCap!==null           ? +hrCap          : estHrCap;
  const actHrBackCutExcav = hrBackCutExcav!==null  ? +hrBackCutExcav : estHrBackCutExcav;
  const actHrBackfill     = hrBackfill!==null      ? +hrBackfill     : estHrBackfill;

  const totCrewHrs = actHrTrench+actHrGravW+actHrFirst+actHrStack+actHrCap+curvedBlockHrs+actHrBackCutExcav+actHrBackfill;
  const laborCost  = totCrewHrs * crewSize * crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  // Materials with unit cost and quantity overrides
  const defBlockPrice  = MAT_PRICES.wall_block_per_sqft||17.50;
  const defCapPrice    = MAT_PRICES.wall_cap_per_lf||7.50;
  const defGravPrice   = MAT_PRICES.cr6||55;
  const defAdhPrice    = ADHESIVE_COST_PER_TUBE;
  const defFabPrice    = FABRIC_WALL_LF_COST;
  const defGeoPrice    = MAT_PRICES.geogrid_per_lf||2.40;
  const defBackPrice   = MAT_PRICES.stone_57;

  const wallFaceSF     = totalLF * courses * (blkH/12);
  const blockOvgPct    = parseFloat(d.ovgBlock)>=0 ? parseFloat(d.ovgBlock) : WALL_BLOCK_OVERAGE;
  const capOvgPct      = parseFloat(d.ovgCap)>=0   ? parseFloat(d.ovgCap)   : WALL_CAP_OVERAGE;
  const gravOvgPctW    = parseFloat(d.ovgGravel)>=0 ? parseFloat(d.ovgGravel): 10;

  const blockSFOrder   = qtyBlock!=null&&qtyBlock!=="" ? parseFloat(qtyBlock) : wallFaceSF*(1+blockOvgPct/100);
  const blockPrice     = ucBlock!=null&&ucBlock!==""   ? parseFloat(ucBlock)  : defBlockPrice;
  const blockCost      = blockSFOrder * blockPrice;

  const capLFOrder     = includeCap ? (qtyCap!=null&&qtyCap!=="" ? parseFloat(qtyCap) : totalLF*(1+capOvgPct/100)) : 0;
  const capPrice       = ucCap!=null&&ucCap!==""       ? parseFloat(ucCap)    : defCapPrice;
  const capCost        = capLFOrder * capPrice;

  const gravTonsOrder  = qtyGravel!=null&&qtyGravel!=="" ? parseFloat(qtyGravel) : gravTons*(1+gravOvgPctW/100);
  const gravPriceW     = ucGravel!=null&&ucGravel!==""   ? parseFloat(ucGravel)  : defGravPrice;
  const gravCostW      = gravTonsOrder * gravPriceW;

  const adhesiveTubes  = Math.ceil((totalLF*courses)/ADHESIVE_LF_PER_TUBE);
  const adhPrice       = ucAdhesive!=null&&ucAdhesive!=="" ? parseFloat(ucAdhesive) : defAdhPrice;
  const adhesiveCost   = adhesiveTubes * adhPrice;

  const fabPriceW      = ucFabric!=null&&ucFabric!==""   ? parseFloat(ucFabric)  : defFabPrice;
  const fabricCost     = totalLF * fabPriceW;

  const geoPrice       = ucGeogrid!=null&&ucGeogrid!=="" ? parseFloat(ucGeogrid) : defGeoPrice;
  const geogridCost    = includeGeogrid ? totalLF*geoPrice : 0;

  const drainCost      = includeDrainPipe ? totalLF*2.50 : 0;

  const backfillTonsOrder = qtyBackfill!=null&&qtyBackfill!=="" ? parseFloat(qtyBackfill) : backfillTons;
  const backPriceW     = ucBackfill!=null&&ucBackfill!=="" ? parseFloat(ucBackfill) : defBackPrice;
  const backfillMatCost = backfillTonsOrder * backPriceW;

  const rentalCost     = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = blockCost+capCost+adhesiveCost+geogridCost+drainCost+fabricCost+backfillMatCost+gravCostW;
  const rawDeliv = dirtOut.cost+stoneIn.cost+backCutDirt.cost+backfillStone.cost+(+deliveryCost||0)+(+disposalCost||0);
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    straightLF, curvedLF, totalLF, courses, buried, digDepthIn, gravDepthIn,
    netDigCY, gravTons, dirtOut, stoneIn,
    wallHeightFt, backCutDist, backCutNetCY, backCutCY, backCutDirt,
    backfillTons, backfillTonsOrder, backfillStone, backfillMatCost,
    estHrBackCutExcav, estHrBackfill,
    actHrBackCutExcav, actHrBackfill,
    estHrTrench, estHrGravWall, estHrFirst, estHrStack, estHrCap, curvedBlockHrs,
    actHrTrench, actHrGravW, actHrFirst, actHrStack, actHrCap,
    totCrewHrs, laborCost, jobDays,
    wallFaceSF, blockSFOrder, blockPrice, blockCost,
    capLFOrder, capPrice, capCost,
    gravTonsOrder, gravPriceW, gravCostW,
    adhesiveTubes, adhPrice, adhesiveCost,
    fabPriceW, fabricCost, geogridCost, geoPrice, drainCost,
    backPriceW,
    defBlockPrice, defCapPrice, defGravPrice, defAdhPrice, defFabPrice, defGeoPrice, defBackPrice,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
    equipMode, trenchMult, baseMult,
    equipLabel: equipMode==="full"?"Full setup":equipMode==="skid"?"Skid only":"Hand only",
  };
}

// ─── STEPS CALC ───────────────────────────────────────────────────────────────
export function calcSteps(d) {
  const {
    stepType="standard", numRisers=3, baseWidthFt=6,
    hasLanding=false, landingWidthFt=0, landingDepthFt=0,
    isRadius=false, treadType="wall_cap",
    crewSize=3, markupPct=DEFAULT_MARKUP,
    blockSpec="", capSpec="", location="",
    hrBlock=null, hrCap=null,
    rentals=[],
    ucBlock=null, ucTread=null, ucAdhesive=null, ucGravel=null, ucLanding=null,
    qtyBlock=null, qtyGravel=null,
  } = d;

  const N     = parseInt(numRisers)||3;
  const baseW = parseFloat(baseWidthFt)||6;
  const BLOCK_H = STEP_BLOCK_H_IN/12;
  const BLOCK_D = 10/12;
  const totalRun = N * BLOCK_D;

  let totalBlockSqft=0, totalCapLf=0, totalBuildLf=0;

  for (let i=1; i<=N; i++) {
    const courseW = stepType==="wraparound" ? Math.max(0, baseW-(i-1)*2) : baseW;
    if (courseW<=0) continue;
    const sideDepth = totalRun-(i-1)*BLOCK_D;
    totalBlockSqft += courseW*BLOCK_H + 2*sideDepth*BLOCK_H;
    totalCapLf += courseW;
    totalBuildLf += courseW + 2*sideDepth;
  }

  // Landing adds block on two sides at full height
  const landW = parseFloat(landingWidthFt)||0;
  const landD = parseFloat(landingDepthFt)||0;
  let landingBlockSqft=0, landingCapLf=0, landingPaverSF=0;
  if (hasLanding && landW>0 && landD>0) {
    const landingHeight = N * BLOCK_H;
    landingBlockSqft = 2 * (landD * landingHeight);  // two side walls
    landingCapLf = landW;
    landingPaverSF = landW * landD;
    totalBuildLf += landW + 2*landD;
  }

  const blockWithOvg = (totalBlockSqft+landingBlockSqft)*(1+STEP_BLOCK_OVERAGE/100);
  const capWithOvg   = (totalCapLf+landingCapLf)*(1+STEP_CAP_OVERAGE/100);

  const estHrBlock = parseFloat((totalBuildLf*(HOURS_PER_DAY/STEP_LF_PER_DAY)).toFixed(2));
  const estHrCap   = STEP_CAP_HRS_FLAT;
  const paverCuts  = (stepType==="radius"||isRadius) ? STEP_PAVER_CUT_RAD : STEP_PAVER_CUT_STD;

  const actHrBlock = hrBlock!==null ? +hrBlock : estHrBlock;
  const actHrCap   = hrCap!==null   ? +hrCap   : estHrCap;

  const totCrewHrs = actHrBlock+actHrCap+paverCuts;
  const crew       = getCrew(crewSize);
  const laborCost  = totCrewHrs*crewSize*crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  // Tread material
  const tread = TREAD_TYPES.find(t=>t.id===treadType)||TREAD_TYPES[0];
  const defBlockPrice  = MAT_PRICES.wall_block_per_sqft||17.50;
  const defAdhPrice    = ADHESIVE_COST_PER_TUBE;
  const defGravPrice   = MAT_PRICES.stone_57;
  const defLandPrice   = 5.50;

  const blockSFOrder   = qtyBlock!=null&&qtyBlock!=="" ? parseFloat(qtyBlock) : blockWithOvg;
  const blockPriceS    = ucBlock!=null&&ucBlock!==""   ? parseFloat(ucBlock)  : defBlockPrice;
  const blockCost      = blockSFOrder * blockPriceS;

  const adhesiveTubes  = Math.ceil(blockWithOvg/15);
  const adhPriceS      = ucAdhesive!=null&&ucAdhesive!=="" ? parseFloat(ucAdhesive) : defAdhPrice;
  const adhesiveCost   = adhesiveTubes * adhPriceS;

  const gravelCY       = (totalBuildLf*BLOCK_H*BLOCK_D)/27*1.10;
  const gravelTons     = gravelCY*CY_TO_TONS;
  const gravTonsOrder  = qtyGravel!=null&&qtyGravel!=="" ? parseFloat(qtyGravel) : gravelTons;
  const gravPriceS     = ucGravel!=null&&ucGravel!==""   ? parseFloat(ucGravel)  : defGravPrice;
  const gravelCost     = gravTonsOrder * gravPriceS;

  const stoneIn        = calcStoneIn(gravelTons);

  // Tread cost
  const defTreadPrice  = tread.id==="wall_cap" ? (MAT_PRICES.wall_cap_per_lf||7.50)
                       : tread.id==="precast"  ? (MAT_PRICES.precast_tread||105)
                       : (MAT_PRICES.bluestone_tread_per_lf||25);
  const treadPrice     = ucTread!=null&&ucTread!=="" ? parseFloat(ucTread) : defTreadPrice;
  let treadCost=0;
  const treadQtyLabel  = tread.id==="wall_cap" ? fmtD(capWithOvg,1)+" LF"
                       : tread.id==="precast"  ? String(N+(hasLanding?1:0))+" treads"
                       : fmtD((totalCapLf+landingCapLf)*1.10,1)+" LF";
  if (tread.id==="wall_cap")  treadCost = capWithOvg * treadPrice;
  if (tread.id==="precast")   treadCost = (N+(hasLanding?1:0)) * treadPrice;
  if (tread.id==="bluestone") treadCost = (totalCapLf+landingCapLf)*1.10 * treadPrice;

  const landPriceS     = ucLanding!=null&&ucLanding!=="" ? parseFloat(ucLanding) : defLandPrice;
  const landingPaverCost = landingPaverSF>0 ? landingPaverSF*landPriceS : 0;

  const rentalCost     = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);
  const rawMatl  = blockCost+treadCost+adhesiveCost+landingPaverCost+gravelCost;
  const rawDeliv = stoneIn.cost;
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    N, baseW, totalRun, totalBuildLf,
    totalBlockSqft, blockWithOvg, totalCapLf, capWithOvg,
    landingBlockSqft, landingPaverSF,
    gravelCY, gravelTons, gravTonsOrder, gravelCost, stoneIn,
    estHrBlock, estHrCap, paverCuts,
    actHrBlock, actHrCap,
    totCrewHrs, laborCost, jobDays,
    blockSFOrder, blockPriceS, blockCost,
    treadCost, treadPrice, treadQtyLabel, defTreadPrice,
    adhesiveTubes, adhPriceS, adhesiveCost,
    landingPaverCost, landPriceS,
    gravPriceS, defGravPrice,
    defBlockPrice, defAdhPrice, defLandPrice,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
  };
}

// ─── DRAINAGE CALC ────────────────────────────────────────────────────────────
export function calcDrainage(d) {
  const {
    drainType="french",
    lf=0, numPipes=1, numHookups=0,
    pipeType="corrugated",
    equipMode="full",
    dischargeType="popup", dischargeLf=0, dischargeQty=0,
    dischargeHrManual=null,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    hrManual=null, rentals=[],
    ucPipe=null, ucFabric=null, ucStone=null,
    qtyPipe=null, qtyFabricD=null, qtyStone=null,
    ucDsPipe=null, qtyDsPipe=null,
    ucChannelDrain=null, qtyChannelDrain=null,
  } = d;
  const hasExcavator = equipMode==="full";
  const hasMiniSkid  = equipMode==="full" || equipMode==="skid";
  const defPipePriceD = pipeType==="pvc" ? MAT_PRICES.drain_sdr35_per_lf : MAT_PRICES.drain_corrugated_per_lf;
  const pipePricePerLf = ucPipe!=null&&ucPipe!=="" ? parseFloat(ucPipe) : defPipePriceD;
  const defFabricPriceD = FABRIC_NONWOVEN_PER_LF;
  const fabricPriceD = ucFabric!=null&&ucFabric!=="" ? parseFloat(ucFabric) : defFabricPriceD;
  const defStonePriceD = FRENCH_DRAIN_STONE_PER_TON;
  const stonePriceD = ucStone!=null&&ucStone!=="" ? parseFloat(ucStone) : defStonePriceD;

  const LF    = parseFloat(lf)||0;
  const crew  = getCrew(crewSize);
  if (!LF && drainType!=="channel") return null;

  let estHrs=0, matCost=0, stoneTons=0, stoneIn={loads:0,cost:0};
  let trenchCY=0, dirtOut={loose:0,trucks:0,cost:0};

  let dsPipeLFCalc=0,dsPipeLFOrder=0,dsPipePrice=0,dsPipeCost=0,hookupFittingsCost=0;
  let channelLFCalc=0,channelLFOrder=0,channelPrice=0,defChannelPrice=18;

  if (drainType==="french") {
    const drainMult = equipMode==="full" ? 1.0 : equipMode==="skid" ? FRENCH_EQUIP_MULT_SKID : FRENCH_EQUIP_MULT_HAND;
    const scale = (LF/100)**ECONOMY_N;
    estHrs = parseFloat((10 * scale * drainMult).toFixed(2));
    stoneTons = LF * (numPipes>=2 ? FRENCH_STONE_TONS_PER_LF_DUAL : FRENCH_STONE_TONS_PER_LF_SINGLE) * OVERAGE;
    stoneIn = calcStoneIn(stoneTons);
    trenchCY = (LF * OVERAGE * FRENCH_TRENCH_W * FRENCH_TRENCH_D) / 27;
    dirtOut = calcDirtOut(trenchCY);
    const pipes = parseInt(numPipes)||1;
    const pipeLFOrder = qtyPipe!=null&&qtyPipe!=="" ? parseFloat(qtyPipe) : LF*OVERAGE*pipes;
    const pipeCost = pipeLFOrder * pipePricePerLf;
    const fabricLFOrder = qtyFabricD!=null&&qtyFabricD!=="" ? parseFloat(qtyFabricD) : LF*OVERAGE;
    const fabricCostD = fabricLFOrder * fabricPriceD;
    const stoneTonsOrder = qtyStone!=null&&qtyStone!=="" ? parseFloat(qtyStone) : stoneTons;
    const stoneMat = stoneTonsOrder * stonePriceD;
    matCost = pipeCost+fabricCostD+stoneMat;
  } else if (drainType==="downspout") {
    const lf_per_day = (equipMode==="full"||equipMode==="skid") ? DOWNSPOUT_LF_PER_DAY_EXCAV : DOWNSPOUT_LF_PER_DAY_HAND;
    const dsScale = (LF/200)**ECONOMY_N;
    estHrs = parseFloat(((200/lf_per_day)*HOURS_PER_DAY*dsScale).toFixed(2));
    const hookupHrs = (parseInt(numHookups)||0) * DOWNSPOUT_HOOKUP_MAN_HRS / crewSize;
    estHrs += hookupHrs;
    // Full trench: 0.5ft wide × 0.75ft deep — but only top 1.5" hauled off, rest pushed aside/backfilled
    trenchCY = (LF * OVERAGE * 0.5 * 0.75) / 27;
    const haulCY = (LF * OVERAGE * 0.5 * (1.5/12)) / 27;  // only top 1.5" leaves the property
    dirtOut = calcDirtOut(haulCY);
    dsPipeLFCalc   = LF * OVERAGE;
    dsPipePrice     = ucDsPipe!=null&&ucDsPipe!=="" ? parseFloat(ucDsPipe) : pipePricePerLf;
    dsPipeLFOrder   = qtyDsPipe!=null&&qtyDsPipe!=="" ? parseFloat(qtyDsPipe) : dsPipeLFCalc;
    dsPipeCost      = dsPipeLFOrder * dsPipePrice;
    hookupFittingsCost = (parseInt(numHookups)||0)*11;
    matCost = dsPipeCost + hookupFittingsCost;
  } else if (drainType==="channel") {
    defChannelPrice   = MAT_PRICES.channel_drain_per_lf||18;
    channelPrice      = ucChannelDrain!=null&&ucChannelDrain!=="" ? parseFloat(ucChannelDrain) : defChannelPrice;
    channelLFCalc     = parseFloat(lf)||0;
    channelLFOrder    = qtyChannelDrain!=null&&qtyChannelDrain!=="" ? parseFloat(qtyChannelDrain) : channelLFCalc;
    estHrs = parseFloat((channelLFCalc * CHANNEL_HRS_PER_LF).toFixed(2));
    matCost = channelLFOrder * channelPrice;
  }

  // Discharge routing
  let dischargeHrs = 0, dischargeMat = 0;
  if (dischargeType==="popup") {
    dischargeHrs = 0.5;
    dischargeMat = (parseInt(dischargeQty)||1)*20 + (parseInt(dischargeQty)||1)*11;
  } else if (dischargeType==="culvert") {
    dischargeHrs = dischargeHrManual!==null ? +dischargeHrManual : 1.0;
    dischargeMat = parseFloat(dischargeLf||0)*2.50 + (parseInt(dischargeQty)||2)*11;
  } else if (dischargeType==="daylight") {
    dischargeHrs = dischargeHrManual!==null ? +dischargeHrManual : 1.0;
    dischargeMat = 0;
  } else {
    dischargeHrs = dischargeHrManual!==null ? +dischargeHrManual : 0;
  }

  const actHrs       = hrManual!==null ? +hrManual : estHrs;
  const totCrewHrs   = actHrs + dischargeHrs;
  const laborCost    = totCrewHrs*crewSize*crew.rate;
  const jobDays      = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));
  const rentalCost   = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = matCost+dischargeMat;
  // rawDeliv now includes dirt hauling + stone delivery
  const rawDeliv = dirtOut.cost + stoneIn.cost;
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    LF, estHrs, actHrs, dischargeHrs, totCrewHrs, laborCost, jobDays,
    trenchCY, dirtOut, stoneTons, stoneIn, matCost, dischargeMat,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
    equipMode, equipLabel: equipMode==="full"?"Full setup":equipMode==="skid"?"Skid only":"Hand only",
    pipeType, pipePricePerLf, defPipePriceD,
    fabricPriceD, defFabricPriceD,
    stonePriceD, defStonePriceD,
    // Downspout material breakdown
    dsPipeLFCalc, dsPipeLFOrder, dsPipePrice, dsPipeCost, hookupFittingsCost,
    // Channel drain material breakdown
    channelLFCalc, channelLFOrder, channelPrice, defChannelPrice,
  };
}

// ─── SOD CALC ─────────────────────────────────────────────────────────────────
export function calcSod(d) {
  const {
    sqft=0, palletSize="600",
    topsoilNeeded=false, topsoilCY="",
    deliveryCost=0, soilRemovalCost=0,
    equipMode="skid",
    crewSize=3, markupPct=DEFAULT_MARKUP,
    hrPrep=null, hrLay=null, hrSpread=null, rentals=[],
    ucSod=null, ucTopsoil=null, qtySod=null, qtyTopsoil=null,
  } = d;

  const sf   = parseFloat(sqft)||0;
  if (!sf) return null;
  const crew = getCrew(crewSize);
  const pSize = parseInt(palletSize)||600;
  const defSodPrice = pSize===500 ? MAT_PRICES.sod_500sf_pallet : MAT_PRICES.sod_600sf_pallet;
  const sodPrice = ucSod!=null&&ucSod!=="" ? parseFloat(ucSod) : defSodPrice;
  const palletsCalc = Math.ceil(sf/pSize);
  const pallets = qtySod!=null&&qtySod!=="" ? parseInt(qtySod) : palletsCalc;
  const sodCost = pallets*sodPrice;

  // Lay rate: skid available (full or skid-only) = baseline 1.0x; hand only = 1.35x slower
  const hasSkid = equipMode==="full" || equipMode==="skid";
  const layMult = hasSkid ? 1.0 : SOD_LAY_MULT_NO_SKID;
  const estHrLay  = parseFloat((sf/SOD_LAY_SF_PER_CREW_HR * layMult).toFixed(2));
  const estHrPrep = parseFloat((sf*SOD_PREP_HRS_PER_SF).toFixed(2));
  const actHrLay  = hrLay!==null  ? +hrLay  : estHrLay;
  const actHrPrep = hrPrep!==null ? +hrPrep : estHrPrep;

  // Topsoil
  const defTopsoilPrice = MAT_PRICES.topsoil_per_cy;
  const topsoilPrice = ucTopsoil!=null&&ucTopsoil!=="" ? parseFloat(ucTopsoil) : defTopsoilPrice;
  const rawTsCY = topsoilNeeded ? parseFloat(topsoilCY)||0 : 0;
  const tsCYCalc = rawTsCY > 0 ? Math.max(0.5, Math.ceil(rawTsCY/0.5)*0.5) : 0;
  const tsCY = qtyTopsoil!=null&&qtyTopsoil!=="" ? parseFloat(qtyTopsoil) : tsCYCalc;
  const topsoilCost = tsCY * topsoilPrice;

  // Topsoil spread labor: 1 man-hr/CY → crew-hrs
  const estHrSpread = tsCY > 0 ? parseFloat(((tsCY * SPREAD_MAN_HRS_PER_CY) / crewSize).toFixed(2)) : 0;
  const actHrSpread = hrSpread!==null ? +hrSpread : estHrSpread;

  const totCrewHrs = actHrLay + actHrPrep + actHrSpread;
  const laborCost  = totCrewHrs * crewSize * crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));

  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = sodCost + topsoilCost;
  const rawDeliv = parseFloat(deliveryCost)||0;
  const rawExtra = parseFloat(soilRemovalCost)||0;
  const rawCost  = laborCost + rawMatl + rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv+rawExtra, markupPct));

  return {
    sf, pallets, palletsCalc, pSize, sodPrice, defSodPrice, sodCost,
    tsCY, tsCYCalc, topsoilPrice, defTopsoilPrice, topsoilCost,
    estHrLay, estHrPrep, estHrSpread,
    actHrLay, actHrPrep, actHrSpread,
    totCrewHrs, laborCost, jobDays,
    rawMatl, rawDeliv, rawExtra, rawCost, clientPrice, delivPrice, crew,
    equipMode, hasSkid, layMult,
    equipLabel: hasSkid ? "Skid available" : "Hand only",
  };
}

// ─── EXCAV + GRADING CALC ─────────────────────────────────────────────────────
export function calcExcavGrade(d) {
  const {
    mode="grade",
    sqft=0,
    sodCutDepthIn=1,
    gradeDepthIn=3, materialOnSite=false,
    deepDigIn=0, deepGravIn=0,
    equipMode="full",  // "full" | "skid" | "hand"
    topsoilNeeded=false, topsoilCY="",
    fillDirtNeeded=false, fillDirtCY="",
    deliveryCost=0, disposalCost=0,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    hrManual=null, rentals=[],
    ucTopsoil=null, ucFillDirt=null, qtyTopsoil=null, qtyFillDirt=null,
  } = d;
  const hasExcavator = equipMode==="full";
  const hasMiniSkid  = equipMode==="full" || equipMode==="skid";
  // Unified equipment multiplier for grade + deep modes
  const gradeMult = equipMode==="full" ? 1.0 : equipMode==="skid" ? GRADE_EQUIP_MULT_SKID : GRADE_EQUIP_MULT_HAND;

  const sf   = parseFloat(sqft)||0;
  if (!sf) return null;
  const crew = getCrew(crewSize);

  let estHrs=0, netDigCY=0, gravTons=0;
  let dirtOut={loose:0,trucks:0,cost:0}, stoneIn={loads:0,cost:0};

  if (mode==="sodcut") {
    // Sod cut uses its own lookup table — equipKey derived from booleans
    const depKey = parseInt(sodCutDepthIn)<=1 ? 1 : 2;
    const equipKey = (hasExcavator&&hasMiniSkid) ? "full" : hasMiniSkid ? "skid" : "hand";
    const sfPerHr = {full:{1:800,2:550},skid:{1:500,2:300},hand:{1:250,2:150}}[equipKey][depKey];
    estHrs = parseFloat((sf/sfPerHr).toFixed(2));
    netDigCY = (sf*OVERAGE*sodCutDepthIn/12)/27;
    dirtOut = calcDirtOut(netDigCY);
  } else if (mode==="grade") {
    const baseRate = materialOnSite ? GRADE_HRS_PER_CY_ONSITE : GRADE_HRS_PER_CY_HAUL;
    const depFt = parseFloat(gradeDepthIn)||0;
    if (depFt > 0) {
      netDigCY = (sf*OVERAGE*depFt/12)/27;
      const scaleGrade = (netDigCY/18)**ECONOMY_N;
      estHrs = parseFloat((18*baseRate*scaleGrade*gradeMult).toFixed(2));
      dirtOut = calcDirtOut(netDigCY);
    } else {
      const gradeOnlyCY = sf / 400;
      const scaleFlat = (Math.max(gradeOnlyCY,1)/18)**ECONOMY_N;
      estHrs = parseFloat((18*GRADE_HRS_PER_CY_ONSITE*0.3*scaleFlat*gradeMult).toFixed(2));
      netDigCY = 0;
      dirtOut = {loose:0, trucks:0, cost:0};
    }
  } else {
    // deep excav — same gradeMult applies
    const digIn = parseFloat(deepDigIn)||0;
    const gravIn = parseFloat(deepGravIn)||0;
    netDigCY  = (sf*OVERAGE*digIn/12)/27;
    const gravCY = (sf*OVERAGE*gravIn/12)/27;
    gravTons = gravCY*CY_TO_TONS;
    dirtOut   = calcDirtOut(netDigCY);
    stoneIn   = calcStoneIn(gravTons);
    const digHrs  = calcExcavPhase(netDigCY, PAVER_ANCHOR_DIG_CY, PAVER_EXCAV_HRS*0.43, gradeMult);
    const gravHrs = calcGravPhase(gravTons, PAVER_ANCHOR_GRAV_TONS, PAVER_GRAV_HRS*0.57, gradeMult);
    estHrs = parseFloat((digHrs+gravHrs).toFixed(2));
  }

  // Topsoil
  const defTopsoilPrice = MAT_PRICES.topsoil_per_cy;
  const topsoilPrice = ucTopsoil!=null&&ucTopsoil!=="" ? parseFloat(ucTopsoil) : defTopsoilPrice;
  const rawTsCY = topsoilNeeded ? parseFloat(topsoilCY)||0 : 0;
  const tsCYCalc = rawTsCY > 0 ? Math.max(0.5, Math.ceil(rawTsCY/0.5)*0.5) : 0;
  const tsCY = qtyTopsoil!=null&&qtyTopsoil!=="" ? parseFloat(qtyTopsoil) : tsCYCalc;
  const topsoilCost = tsCY * topsoilPrice;

  // Fill dirt
  const defFillPrice = MAT_PRICES.fill_dirt_per_cy;
  const fillPrice = ucFillDirt!=null&&ucFillDirt!=="" ? parseFloat(ucFillDirt) : defFillPrice;
  const rawFillCY = fillDirtNeeded ? parseFloat(fillDirtCY)||0 : 0;
  const fillCYCalc = rawFillCY > 0 ? Math.max(0.5, Math.ceil(rawFillCY/0.5)*0.5) : 0;
  const fillCY = qtyFillDirt!=null&&qtyFillDirt!=="" ? parseFloat(qtyFillDirt) : fillCYCalc;
  const fillDirtCost = fillCY * fillPrice;

  // Spread labor — topsoil and fill dirt combined at 1 man-hr/CY per crew member
  const spreadCY = tsCY + fillCY;
  const spreadCrewHrs = spreadCY > 0 ? (spreadCY * SPREAD_MAN_HRS_PER_CY * crewSize) / crewSize : 0;
  // spreadCrewHrs = total crew-hours for spreading (man-hrs / crewSize = crew-hrs)
  const spreadManHrs = spreadCY * SPREAD_MAN_HRS_PER_CY; // total man-hours
  const spreadCrewHrsFinal = spreadManHrs / crewSize;

  const actHrs = hrManual!==null ? +hrManual : estHrs;
  const totCrewHrs = actHrs + spreadCrewHrsFinal;
  const laborCost  = totCrewHrs * crewSize * crew.rate;
  const jobDays    = parseFloat((totCrewHrs/HOURS_PER_DAY).toFixed(2));
  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = topsoilCost + fillDirtCost;
  const rawDeliv = dirtOut.cost+stoneIn.cost+(+deliveryCost||0)+(+disposalCost||0);
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    sf, mode, netDigCY, gravTons, dirtOut, stoneIn,
    tsCY, tsCYCalc, topsoilPrice, defTopsoilPrice, topsoilCost,
    fillCY, fillCYCalc, fillPrice, defFillPrice, fillDirtCost,
    spreadCY, spreadCrewHrsFinal,
    estHrs, actHrs, totCrewHrs, laborCost, jobDays,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
    equipMode, gradeMult,
    equipLabel: equipMode==="full"?"Full setup":equipMode==="skid"?"Skid only":"Hand only",
  };
}

// ─── STONES CALC ──────────────────────────────────────────────────────────────
export function calcStones(d) {
  const {
    layers=[], steppingStones=[], boulders=0,
    equipMode="full",
    includeFabric=false, fabricSF="", fabricOvg=30,
    crewSize=3, markupPct=DEFAULT_MARKUP,
    deliveryCost=0, disposalCost=0,
    hrManual=null, rentals=[],
  } = d;
  const hasExcavator = equipMode==="full";
  const hasMiniSkid  = equipMode==="full" || equipMode==="skid";
  // Install mult: moving + placing bulk material is much harder without machines
  const installMult = equipMode==="full" ? 1.0 : equipMode==="skid" ? STONES_INSTALL_MULT_SKID : STONES_INSTALL_MULT_HAND;
  const crew = getCrew(crewSize);
  let totalManHrs=0, totalTons=0, totalStoneLoads=0;
  let totalDirtCY=0, totalFabricSF=0, totalMatCost=0;

  // Layers (river rock, gravel beds, dry creek)
  const layerResults = layers.map(l => {
    if (!l.sf || !l.depth_in || !l.stoneType) return null;
    const sf     = parseFloat(l.sf)||0;
    const depIn  = parseFloat(l.depth_in)||3;
    const digIn  = parseFloat(l.dig_in)||0;
    const stype  = STONE_TYPES.find(s=>s.id===l.stoneType)||STONE_TYPES[0];
    const stoneCY = (sf*OVERAGE*depIn/12)/27;
    const tons    = stoneCY*CY_TO_TONS;
    // Install labor scaled by equipment access — moving stone from truck to area
    const installManHrs = (tons/stype.tonsPerManHr) * installMult;
    const fabricSF = sf*OVERAGE;
    const fabricCost = fabricSF*0.158;
    const stoneCost  = tons*stype.pricePerTon;
    let digManHrs=0, digCY=0;
    if (digIn>0) {
      digCY = (sf*OVERAGE*digIn/12)/27;
      const digEquipMult = equipMult(hasExcavator,hasMiniSkid,PAVER_EXCAV_MULT_SKID,PAVER_EXCAV_MULT_HAND);
      const digCrewHrs = calcExcavPhase(digCY,PAVER_ANCHOR_DIG_CY,PAVER_EXCAV_HRS*0.43,digEquipMult);
      digManHrs = digCrewHrs*crewSize;
    }
    const dirtOut = calcDirtOut(digCY);
    totalManHrs   += installManHrs+digManHrs;
    totalTons     += tons;
    totalDirtCY   += digCY;
    totalFabricSF += fabricSF;
    totalMatCost  += stoneCost+fabricCost;
    return {sf, depIn, digIn, tons, installManHrs, digManHrs, fabricCost, stoneCost, dirtOut, stype};
  }).filter(Boolean);

  // Stepping stones
  const ssResults = steppingStones.map(ss => {
    const qty  = parseInt(ss.qty)||0;
    const base = ss.base||"sand";
    const areaFt = parseFloat(ss.area)||0;
    // Placement labor scaled by installMult — hand-setting stones is harder without machines nearby
    const placeManHrs = qty*STEP_STONE_PLACE_MIN/60 * installMult;
    let prepManHrs=0, baseTons=0, digCY=0, fabricSF=0;
    if (base==="stone" && areaFt>0) {
      const digIn = parseFloat(ss.dig_in)||4;
      const baseIn = parseFloat(ss.base_in)||3;
      digCY = (areaFt*OVERAGE*digIn/12)/27;
      const baseCY = (areaFt*OVERAGE*baseIn/12)/27;
      baseTons = baseCY*CY_TO_TONS;
      fabricSF = areaFt*OVERAGE;
      const digEquipMult = equipMult(hasExcavator,hasMiniSkid,PAVER_EXCAV_MULT_SKID,PAVER_EXCAV_MULT_HAND);
      prepManHrs = calcExcavPhase(digCY,PAVER_ANCHOR_DIG_CY,PAVER_EXCAV_HRS*0.43,digEquipMult)*crewSize;
      totalDirtCY  += digCY;
      totalTons    += baseTons;
      totalFabricSF += fabricSF;
    }
    const totalSSManHrs = placeManHrs+prepManHrs;
    const baseCost  = baseTons*60;
    const fabricCost = fabricSF*0.158;
    totalManHrs  += totalSSManHrs;
    totalMatCost += baseCost+fabricCost;
    return {qty, base, placeManHrs, prepManHrs, totalSSManHrs, baseTons, digCY, baseCost, fabricCost};
  });

  // Boulders
  const boulderQty = parseInt(boulders)||0;
  if (boulderQty>0) {
    totalManHrs  += boulderQty*0.75;
    totalMatCost += boulderQty*200;
  }

  // Optional landscape fabric (separate from per-layer fabric in stepping stone bases)
  const fabSF = includeFabric ? (parseFloat(fabricSF)||0) : 0;
  const fabOvgMult = 1 + (parseFloat(fabricOvg)||30)/100;
  const fabricSegCost = fabSF > 0 ? fabSF * fabOvgMult * 0.158 : 0;

  const dirtOut  = calcDirtOut(totalDirtCY);
  const loads    = Math.ceil(totalTons/STONE_TONS_PER_LOAD);
  const stoneIn  = {loads, cost:loads*STONE_LOAD_COST};
  const actHrs   = hrManual!==null ? +hrManual : parseFloat((totalManHrs/crewSize).toFixed(2));
  const laborCost = actHrs*crewSize*crew.rate;
  const jobDays   = parseFloat((actHrs/HOURS_PER_DAY).toFixed(2));
  const rentalCost = (rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);

  const rawMatl  = totalMatCost + fabricSegCost;
  const rawDeliv = dirtOut.cost+stoneIn.cost+(+deliveryCost||0)+(+disposalCost||0);
  const rawCost  = laborCost+rawMatl+rentalCost;
  const clientPrice = Math.round(applyMarkup(rawCost, markupPct));
  const delivPrice  = Math.round(applyMarkup(rawDeliv, markupPct));

  return {
    layerResults, ssResults, boulderQty,
    totalManHrs, totalTons, totalDirtCY, totalFabricSF, totalMatCost,
    fabSF, fabOvgMult, fabricSegCost,
    dirtOut, stoneIn, actHrs, laborCost, jobDays,
    rawMatl, rawDeliv, rawCost, clientPrice, delivPrice, crew,
    equipMode, installMult,
    equipLabel: equipMode==="full"?"Full setup":equipMode==="skid"?"Skid only":"Hand only",
  };
}


