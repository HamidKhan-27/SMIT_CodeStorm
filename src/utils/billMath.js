import { DEFAULT_TARIFF_CONFIG } from '../data/tariffs';

/**
 * Computes monthly kWh units for a single appliance item.
 */
export function calculateApplianceMonthlyUnits(item) {
  const qty = Number(item.qty) || 0;
  const watts = Number(item.watts) || 0;
  const hours = Number(item.hoursPerDay ?? item.defaultHours) || 0;
  const dutyCycle = Number(item.dutyCycle ?? 1);
  if (qty <= 0 || watts <= 0 || hours <= 0) return 0;

  return (qty * watts * dutyCycle * hours * 30) / 1000;
}

/**
 * Computes total monthly units across all home appliances.
 */
export function calculateTotalMonthlyUnits(items) {
  return items.reduce((sum, item) => sum + calculateApplianceMonthlyUnits(item), 0);
}

/**
 * Runs progressive slab calculation across the active slab table.
 */
function calculateSlabEnergy(units, slabs) {
  const breakdown = [];
  let baseEnergy = 0;

  for (const slab of slabs) {
    if (units < slab.min) break;
    const upper = Math.min(units, slab.max);
    const slabUnits = Math.max(0, upper - (slab.min - 1));
    if (slabUnits <= 0) continue;

    const cost = slabUnits * slab.rate;
    baseEnergy += cost;
    breakdown.push({
      id: slab.id,
      label: slab.label,
      units: Number(slabUnits.toFixed(1)),
      rate: slab.rate,
      cost: Math.round(cost),
    });
  }

  return { baseEnergy, breakdown };
}

function getFixedCharge(units, isProtected, fixedCharges) {
  if (isProtected) return fixedCharges.protected;
  if (units <= 300) return fixedCharges.upTo300;
  if (units <= 400) return fixedCharges.upTo400;
  if (units <= 500) return fixedCharges.upTo500;
  if (units <= 600) return fixedCharges.upTo600;
  return fixedCharges.above600;
}

/**
 * Full Karachi residential bill estimator with Protected-Slab Cliff analysis.
 */
export function calculateBillBreakdown(rawUnits, options = {}) {
  const tariff = options.tariff || DEFAULT_TARIFF_CONFIG;
  const units = Math.max(0, Math.round(Number(rawUnits) || 0));
  const peakShare = Math.min(0.8, Math.max(0, Number(options.peakShare ?? 0.25)));
  const wasProtectedLast6Months = options.wasProtectedLast6Months ?? true;

  if (units === 0) {
    return {
      units: 0,
      isProtected: true,
      cliffStatus: 'safe',
      unitsFromCliff: tariff.protectedThresholdUnits,
      cliffPenaltyPKR: 0,
      slabBreakdown: [],
      baseEnergy: 0,
      peakAdjustment: 0,
      fcaCharge: 0,
      qtaCharge: 0,
      fixedCharge: 0,
      electricityDuty: 0,
      gst: 0,
      tvFee: tariff.tvFee,
      totalPayable: tariff.tvFee,
      effectiveRate: 0,
      nextSlab: tariff.protectedSlabs[0],
      unitsToNextSlab: 100,
    };
  }

  const isProtected = wasProtectedLast6Months && units <= tariff.protectedThresholdUnits;
  const activeSlabs = isProtected ? tariff.protectedSlabs : tariff.nonProtectedSlabs;

  const { baseEnergy, breakdown: slabBreakdown } = calculateSlabEnergy(units, activeSlabs);

  // Subtle peak-window surcharge illustration when high-load hours fall in 6-10 PM
  const peakAdjustment =
    !isProtected && options.includePeakEstimate
      ? baseEnergy * peakShare * (tariff.peakMultiplier - 1) * 0.35
      : 0;

  const fcaCharge = units * tariff.fcaPerUnit;
  const qtaCharge = units * tariff.qtaPerUnit;
  const fixedCharge = getFixedCharge(units, isProtected, tariff.fixedCharges);
  const electricityDuty = (baseEnergy + peakAdjustment) * tariff.electricityDutyRate;

  const taxableSubtotal = baseEnergy + peakAdjustment + fcaCharge + qtaCharge + fixedCharge + electricityDuty;
  const gst = taxableSubtotal * tariff.gstRate;
  const totalPayable = Math.round(taxableSubtotal + gst + tariff.tvFee);
  const effectiveRate = totalPayable / units;

  // Protected-Slab Cliff Shield calculation
  const threshold = tariff.protectedThresholdUnits;
  const unitsFromCliff = threshold - units; // positive = below limit, negative = over limit

  let cliffStatus = 'safe';
  if (wasProtectedLast6Months) {
    if (units > threshold) cliffStatus = 'exceeded';
    else if (units >= threshold - 25) cliffStatus = 'danger';
    else if (units >= threshold - 55) cliffStatus = 'watch';
  } else if (units > 300) {
    cliffStatus = 'high-slab';
  }

  // Exact PKR shock between 200 protected vs current bill (or hypothetical 201 bill!)
  let cliffPenaltyPKR = 0;
  if (wasProtectedLast6Months && units > threshold) {
    const safe200 = calculateBillBreakdown(threshold, {
      ...options,
      wasProtectedLast6Months: true,
      _skipCliff: true,
    });
    cliffPenaltyPKR = Math.max(0, totalPayable - safe200.totalPayable);
  } else if (wasProtectedLast6Months && units <= threshold && !options._skipCliff) {
    const over201 = calculateBillBreakdown(threshold + 1, {
      ...options,
      wasProtectedLast6Months: true,
      _skipCliff: true,
    });
    const safe200 = calculateBillBreakdown(threshold, {
      ...options,
      wasProtectedLast6Months: true,
      _skipCliff: true,
    });
    cliffPenaltyPKR = Math.max(0, over201.totalPayable - safe200.totalPayable);
  }

  const nextSlab = activeSlabs.find((s) => s.max >= units && s.max !== Infinity);
  const unitsToNextSlab = nextSlab ? Math.max(0, nextSlab.max - units) : null;

  return {
    units,
    isProtected,
    cliffStatus,
    unitsFromCliff,
    cliffPenaltyPKR: Math.round(cliffPenaltyPKR),
    slabBreakdown,
    baseEnergy: Math.round(baseEnergy),
    peakAdjustment: Math.round(peakAdjustment),
    fcaCharge: Math.round(fcaCharge),
    qtaCharge: Math.round(qtaCharge),
    fixedCharge: Math.round(fixedCharge),
    electricityDuty: Math.round(electricityDuty),
    gst: Math.round(gst),
    tvFee: tariff.tvFee,
    totalPayable,
    effectiveRate: Number(effectiveRate.toFixed(2)),
    nextSlab: nextSlab || null,
    unitsToNextSlab,
  };
}

/**
 * Generates ROI-ranked saving opportunities tied directly to the user's active appliances.
 * Accounts for Protected-Slab cliff recovery bonuses!
 */
export function rankSavingsOpportunities(items, options = {}) {
  const baseUnits = calculateTotalMonthlyUnits(items);
  const baseBill = calculateBillBreakdown(baseUnits, options);

  const actions = [];

  for (const item of items) {
    if (!item.savingAction) continue;
    const itemUnits = calculateApplianceMonthlyUnits(item);
    if (itemUnits < 2) continue;

    const savedUnits = itemUnits * item.savingAction.reductionFactor;
    if (savedUnits < 1) continue;

    const newBill = calculateBillBreakdown(baseUnits - savedUnits, options);
    const savedPKR = Math.max(0, baseBill.totalPayable - newBill.totalPayable);
    const savesCliff = baseBill.cliffStatus === 'exceeded' && newBill.isProtected;

    actions.push({
      id: item.savingAction.id,
      applianceId: item.id,
      applianceName: item.name,
      title: item.savingAction.title,
      subtitle: item.savingAction.subtitle,
      comfortImpact: item.savingAction.comfortImpact,
      category: item.savingAction.category,
      savedUnits: Number(savedUnits.toFixed(1)),
      savedPKR,
      savesCliff,
    });
  }

  return actions.sort((a, b) => b.savedPKR - a.savedPKR);
}

/**
 * Computes combined Before vs After projection for a set of enabled saving action IDs.
 */
export function simulateSavingsSelection(items, enabledActionIds, options = {}) {
  const baseUnits = calculateTotalMonthlyUnits(items);
  const baseBill = calculateBillBreakdown(baseUnits, options);
  const activeSet = new Set(enabledActionIds);

  let totalSavedUnits = 0;
  for (const item of items) {
    if (!item.savingAction || !activeSet.has(item.savingAction.id)) continue;
    totalSavedUnits += calculateApplianceMonthlyUnits(item) * item.savingAction.reductionFactor;
  }

  const afterUnits = Math.max(0, baseUnits - totalSavedUnits);
  const afterBill = calculateBillBreakdown(afterUnits, options);

  return {
    beforeUnits: Math.round(baseUnits),
    afterUnits: Math.round(afterUnits),
    savedUnits: Math.round(baseUnits - afterUnits),
    beforeBill: baseBill,
    afterBill,
    monthlySavingsPKR: Math.max(0, baseBill.totalPayable - afterBill.totalPayable),
    annualSavingsPKR: Math.max(0, (baseBill.totalPayable - afterBill.totalPayable) * 12),
    recoveredProtected: baseBill.cliffStatus === 'exceeded' && afterBill.isProtected,
  };
}
