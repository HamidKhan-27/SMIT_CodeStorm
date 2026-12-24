/**
 * Editable reference residential tariff configuration for Karachi (K-Electric style slabs).
 * Clearly marked as reference estimates so households & admins can adjust rates
 * whenever NEPRA revises quarterly/monthly tariffs.
 */
export const DEFAULT_TARIFF_CONFIG = {
  version: '2026-ref-v1',
  sourceLabel: 'Editable Reference Tariff (Residential Slab Model)',
  protectedThresholdUnits: 200,
  peakWindow: {
    start: '18:00',
    end: '22:00',
    label: '6:00 PM – 10:00 PM',
  },
  // Protected consumers: consecutive 6 months <= 200 units/month
  protectedSlabs: [
    { id: 'p-1', min: 1, max: 100, rate: 14.2, label: '1 – 100 units (Lifeline / Protected)' },
    { id: 'p-2', min: 101, max: 200, rate: 19.6, label: '101 – 200 units (Protected)' },
  ],
  // Non-protected consumers (single-phase residential progressive slabs)
  nonProtectedSlabs: [
    { id: 'np-1', min: 1, max: 100, rate: 22.8, label: '1 – 100 units' },
    { id: 'np-2', min: 101, max: 200, rate: 29.4, label: '101 – 200 units' },
    { id: 'np-3', min: 201, max: 300, rate: 34.8, label: '201 – 300 units' },
    { id: 'np-4', min: 301, max: 400, rate: 40.5, label: '301 – 400 units' },
    { id: 'np-5', min: 401, max: 500, rate: 43.2, label: '401 – 500 units' },
    { id: 'np-6', min: 501, max: 600, rate: 45.1, label: '501 – 600 units' },
    { id: 'np-7', min: 601, max: 700, rate: 47.4, label: '601 – 700 units' },
    { id: 'np-8', min: 701, max: Infinity, rate: 52.8, label: '701+ units' },
  ],
  // Fixed monthly charges by consumption bracket (PKR)
  fixedCharges: {
    protected: 0,
    upTo300: 200,
    upTo400: 400,
    upTo500: 500,
    upTo600: 675,
    above600: 1000,
  },
  // Additional variable charges & taxes (editable)
  fcaPerUnit: 2.35, // Fuel Charge Adjustment (PKR/unit estimate)
  qtaPerUnit: 1.75, // Quarterly Tariff Adjustment (PKR/unit estimate)
  electricityDutyRate: 0.015, // 1.5% on base energy
  gstRate: 0.18, // 18% GST
  tvFee: 35, // PTV license fee (PKR/month)
  peakMultiplier: 1.28, // Approx Time-of-Use surcharge illustration
};
