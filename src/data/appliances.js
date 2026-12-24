/**
 * Realistic Karachi household appliances with practical wattage,
 * compressor/thermostat duty cycles, and concrete saving actions.
 */
export const APPLIANCE_CATALOG = [
  {
    id: 'inverter-ac',
    name: 'Inverter AC (1.5 Ton)',
    category: 'Cooling',
    watts: 1350,
    dutyCycle: 0.68, // compressor cycles down once room cools
    defaultQty: 1,
    defaultHours: 5,
    peakSensitive: true,
    note: 'Set at 26°C with ceiling fan to cut compressor load.',
    savingAction: {
      id: 'ac-26c',
      title: 'Raise AC temperature from 22°C to 26°C',
      subtitle: 'Use a ceiling fan alongside — cuts cooling energy ~24% with almost no comfort loss.',
      reductionFactor: 0.24,
      comfortImpact: 'Low',
      category: 'Habit',
    },
  },
  {
    id: 'ceiling-fan',
    name: 'Ceiling Fan (Standard)',
    category: 'Cooling',
    watts: 80,
    dutyCycle: 1,
    defaultQty: 3,
    defaultHours: 14,
    peakSensitive: false,
    note: 'Upgrade old copper-winding fans to BLDC inverter fans (35W).',
    savingAction: {
      id: 'fan-bldc',
      title: 'Switch standard fans to 35W BLDC Inverter Fans',
      subtitle: 'Cuts fan power usage by ~55% every single day — ideal for UPS backup too.',
      reductionFactor: 0.55,
      comfortImpact: 'None',
      category: 'Upgrade',
    },
  },
  {
    id: 'refrigerator',
    name: 'Refrigerator (Double Door)',
    category: 'Kitchen',
    watts: 220,
    dutyCycle: 0.42, // runs ~42% of the day
    defaultQty: 1,
    defaultHours: 24,
    peakSensitive: false,
    note: 'Keep 4 inches away from walls and check rubber door gasket.',
    savingAction: {
      id: 'fridge-eco',
      title: 'Set fridge thermostat to Medium + clean rear coils',
      subtitle: 'Avoids over-cooling & reduces compressor run time by ~18%.',
      reductionFactor: 0.18,
      comfortImpact: 'None',
      category: 'Maintenance',
    },
  },
  {
    id: 'water-motor',
    name: 'Water Pump / Motor (1 HP)',
    category: 'Utility',
    watts: 750,
    dutyCycle: 1,
    defaultQty: 1,
    defaultHours: 1,
    peakSensitive: true,
    note: 'Schedule before load-shedding and outside 6–10 PM peak window.',
    savingAction: {
      id: 'motor-offpeak',
      title: 'Cut daily motor run by 20 min & run off-peak',
      subtitle: 'Fix leaking tank valves/taps and avoid 6–10 PM peak hours.',
      reductionFactor: 0.33,
      comfortImpact: 'None',
      category: 'Schedule',
    },
  },
  {
    id: 'iron',
    name: 'Clothes Iron',
    category: 'Laundry',
    watts: 1100,
    dutyCycle: 0.72,
    defaultQty: 1,
    defaultHours: 0.6,
    peakSensitive: true,
    note: 'Batch-iron weekly clothes together instead of reheating daily.',
    savingAction: {
      id: 'iron-batch',
      title: 'Batch-iron clothes twice a week (off-peak)',
      subtitle: 'Eliminates repeated warm-up cycles and saves ~35% iron units.',
      reductionFactor: 0.35,
      comfortImpact: 'Low',
      category: 'Schedule',
    },
  },
  {
    id: 'washing-machine',
    name: 'Washing Machine',
    category: 'Laundry',
    watts: 450,
    dutyCycle: 0.8,
    defaultQty: 1,
    defaultHours: 0.5,
    peakSensitive: true,
    note: 'Use full loads and cold water wash cycle.',
    savingAction: {
      id: 'wash-cold',
      title: 'Switch to full-load cold wash outside peak hours',
      subtitle: 'Reduces run sessions by ~30% per month.',
      reductionFactor: 0.3,
      comfortImpact: 'Low',
      category: 'Schedule',
    },
  },
  {
    id: 'led-bulb',
    name: 'LED Bulbs (12W)',
    category: 'Lighting',
    watts: 12,
    dutyCycle: 1,
    defaultQty: 6,
    defaultHours: 7,
    peakSensitive: false,
    note: 'Turn off daylight bulbs & hallways after midnight.',
    savingAction: {
      id: 'led-trim',
      title: 'Trim unused corridor & room lighting by 2 hrs/day',
      subtitle: 'Easy habit win — ~28% lighting reduction.',
      reductionFactor: 0.28,
      comfortImpact: 'None',
      category: 'Habit',
    },
  },
  {
    id: 'tv-router',
    name: 'LED TV + Wi-Fi Router',
    category: 'Electronics',
    watts: 95,
    dutyCycle: 1,
    defaultQty: 1,
    defaultHours: 6,
    peakSensitive: false,
    note: 'Power off standby strips overnight (saves phantom load).',
    savingAction: {
      id: 'standby-off',
      title: 'Kill overnight standby load & auto-sleep TV',
      subtitle: 'Trims ~22% wasted electronics runtime.',
      reductionFactor: 0.22,
      comfortImpact: 'None',
      category: 'Habit',
    },
  },
  {
    id: 'electric-kettle',
    name: 'Electric Kettle / Dispenser',
    category: 'Kitchen',
    watts: 1500,
    dutyCycle: 0.85,
    defaultQty: 0,
    defaultHours: 0.3,
    peakSensitive: true,
    note: 'Heating elements spike units fast — switch hot side off at night.',
    savingAction: {
      id: 'dispenser-timer',
      title: 'Switch off water dispenser heater overnight',
      subtitle: 'Saves ~50% of continuous reheating waste.',
      reductionFactor: 0.5,
      comfortImpact: 'None',
      category: 'Habit',
    },
  },
  {
    id: 'desktop-pc',
    name: 'Laptop / Work Setup',
    category: 'Electronics',
    watts: 65,
    dutyCycle: 1,
    defaultQty: 1,
    defaultHours: 5,
    peakSensitive: false,
    note: 'Keep display brightness moderate & enable power saver.',
    savingAction: {
      id: 'pc-eco',
      title: 'Enable Balanced/Eco sleep mode on workstation',
      subtitle: 'Saves ~25% idle laptop & monitor draw.',
      reductionFactor: 0.25,
      comfortImpact: 'None',
      category: 'Habit',
    },
  },
];

/**
 * Starter preset calibrated right around ~225 units/month so new users immediately
 * experience the Protected-Slab Cliff Shield demo ("25 units over 200!").
 */
export function getStarterAppliances() {
  return APPLIANCE_CATALOG.map((item) => ({
    ...item,
    qty:
      item.id === 'inverter-ac'
        ? 0
        : item.id === 'ceiling-fan'
          ? 2
          : item.id === 'water-motor'
            ? 1
            : item.id === 'iron'
              ? 1
              : item.id === 'led-bulb'
                ? 5
                : item.id === 'refrigerator'
                  ? 1
                  : item.id === 'washing-machine'
                    ? 1
                    : item.id === 'tv-router'
                      ? 1
                      : item.id === 'desktop-pc'
                        ? 1
                        : item.defaultQty,
    hoursPerDay:
      item.id === 'ceiling-fan'
        ? 13
        : item.id === 'water-motor'
          ? 0.9
          : item.id === 'iron'
            ? 0.65
            : item.id === 'led-bulb'
              ? 6
              : item.id === 'tv-router'
                ? 5
                : item.id === 'desktop-pc'
                  ? 4
                  : item.defaultHours,
  }));
}
