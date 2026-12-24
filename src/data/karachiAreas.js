/**
 * Karachi residential areas with baseline daily load-shedding windows (24h HH:MM).
 * Live crowdsourced Firebase outage reports layer directly on top of these schedules.
 */
export const KARACHI_AREAS = [
  {
    id: 'naya-nazimabad',
    name: 'Naya Nazimabad',
    zone: 'District Central',
    feederType: 'Low-Loss',
    dailyOutageHours: 0,
    slots: [],
    tip: 'Grid-exempt corridor. Shift water motor & laundry out of 6–10 PM peak window.',
  },
  {
    id: 'north-nazimabad-h',
    name: 'North Nazimabad (Block H)',
    zone: 'District Central',
    feederType: 'Medium-Loss',
    dailyOutageHours: 3,
    slots: [
      { start: '07:00', end: '08:30', label: 'Morning Cut' },
      { start: '15:30', end: '17:00', label: 'Afternoon Cut' },
    ],
    tip: 'Charge UPS & run water motor by 2:45 PM before the afternoon cut.',
  },
  {
    id: 'nazimabad-7',
    name: 'Nazimabad No. 7',
    zone: 'District Central',
    feederType: 'Medium-Loss',
    dailyOutageHours: 4.5,
    slots: [
      { start: '06:30', end: '08:00', label: 'Morning Cut' },
      { start: '14:00', end: '15:30', label: 'Afternoon Cut' },
      { start: '21:30', end: '23:00', label: 'Night Cut' },
    ],
    tip: 'Cool bedrooms briefly before 9:00 PM to stay comfortable during night cut.',
  },
  {
    id: 'gulshan-13',
    name: 'Gulshan-e-Iqbal (Block 13)',
    zone: 'District East',
    feederType: 'Low-Loss',
    dailyOutageHours: 3,
    slots: [
      { start: '10:00', end: '11:30', label: 'Midday Cut' },
      { start: '17:30', end: '19:00', label: 'Evening Cut' },
    ],
    tip: 'Batch-iron clothes before 9:30 AM and avoid restarting heavy loads right at 7 PM.',
  },
  {
    id: 'johar-15',
    name: 'Gulistan-e-Johar (Block 15)',
    zone: 'District East',
    feederType: 'High-Loss',
    dailyOutageHours: 6,
    slots: [
      { start: '05:30', end: '07:30', label: 'Early Cut' },
      { start: '13:00', end: '15:00', label: 'Afternoon Cut' },
      { start: '20:00', end: '22:00', label: 'Evening Cut' },
    ],
    tip: 'Fill overhead water tank between 9–11 AM; avoid peak-hour motor use.',
  },
  {
    id: 'north-karachi-11b',
    name: 'North Karachi (Sector 11-B)',
    zone: 'District Central',
    feederType: 'High-Loss',
    dailyOutageHours: 6,
    slots: [
      { start: '07:30', end: '09:30', label: 'Morning Cut' },
      { start: '15:00', end: '17:00', label: 'Afternoon Cut' },
      { start: '22:30', end: '00:30', label: 'Late Night Cut' },
    ],
    tip: 'Ensure inverter battery hits 100% by 9:30 PM ahead of the late-night outage.',
  },
  {
    id: 'fb-area-14',
    name: 'Federal B Area (Block 14)',
    zone: 'District Central',
    feederType: 'Low-Loss',
    dailyOutageHours: 3,
    slots: [
      { start: '09:00', end: '10:30', label: 'Morning Cut' },
      { start: '16:00', end: '17:30', label: 'Afternoon Cut' },
    ],
    tip: 'Good window for washing machine: 11:00 AM – 3:30 PM (off-peak, stable supply).',
  },
  {
    id: 'saddar-preedy',
    name: 'Saddar (Preedy)',
    zone: 'District South',
    feederType: 'Medium-Loss',
    dailyOutageHours: 3,
    slots: [
      { start: '08:00', end: '09:30', label: 'Morning Cut' },
      { start: '18:00', end: '19:30', label: 'Evening Cut' },
    ],
    tip: 'Peak window overlaps evening outage — shift ironing & cooking prep to late morning.',
  },
  {
    id: 'clifton-4',
    name: 'Clifton (Block 4)',
    zone: 'District South',
    feederType: 'Exempt',
    dailyOutageHours: 0,
    slots: [],
    tip: 'Exempt feeder. Focus strictly on AC temperature (26°C) and peak-hour tariff control.',
  },
  {
    id: 'dha-6',
    name: 'DHA (Phase 6)',
    zone: 'District South',
    feederType: 'Exempt',
    dailyOutageHours: 0,
    slots: [],
    tip: 'Exempt feeder. Biggest savings come from AC scheduling & pool/motor timers.',
  },
  {
    id: 'lyari-chakiwara',
    name: 'Lyari (Chakiwara)',
    zone: 'District South',
    feederType: 'High-Loss',
    dailyOutageHours: 7.5,
    slots: [
      { start: '06:00', end: '08:30', label: 'Morning Cut' },
      { start: '13:30', end: '16:00', label: 'Afternoon Cut' },
      { start: '21:00', end: '23:30', label: 'Night Cut' },
    ],
    tip: 'Prioritize BLDC ceiling fans & LED lighting to double backup runtime on UPS.',
  },
  {
    id: 'orangi-10',
    name: 'Orangi Town (Sector 10)',
    zone: 'District West',
    feederType: 'High-Loss',
    dailyOutageHours: 7.5,
    slots: [
      { start: '05:00', end: '07:30', label: 'Early Cut' },
      { start: '12:30', end: '15:00', label: 'Afternoon Cut' },
      { start: '19:30', end: '22:00', label: 'Evening Cut' },
    ],
    tip: 'Pump water immediately after the morning slot ends (7:45 AM – 9:00 AM).',
  },
  {
    id: 'korangi-crossing',
    name: 'Korangi Crossing',
    zone: 'District Korangi',
    feederType: 'Medium-Loss',
    dailyOutageHours: 4.5,
    slots: [
      { start: '08:30', end: '10:00', label: 'Morning Cut' },
      { start: '16:30', end: '18:00', label: 'Afternoon Cut' },
      { start: '23:00', end: '00:30', label: 'Late Night Cut' },
    ],
    tip: 'Run heavy appliances between 10:30 AM and 4:00 PM for lowest outage disruption.',
  },
  {
    id: 'malir-cantt',
    name: 'Malir Cantt',
    zone: 'District Malir',
    feederType: 'Exempt',
    dailyOutageHours: 0,
    slots: [],
    tip: 'Exempt feeder. Keep monthly units below target slab by tracking AC & geyser hours.',
  },
];

export function getAreaById(areaId) {
  return KARACHI_AREAS.find((area) => area.id === areaId) || KARACHI_AREAS[1];
}
