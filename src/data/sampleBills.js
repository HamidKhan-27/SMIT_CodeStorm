/**
 * Realistic sample bill results for instant stage-demo fallback if Wi-Fi fails
 * or a judge wants to preview Gemini Bill X-Ray without photographing a physical bill.
 */
export const SAMPLE_BILLS = [
  {
    id: 'sample-cliff',
    label: 'Sample 1 — 214 Units (Slab Cliff Danger)',
    provider: 'K-Electric (Sample)',
    billingMonth: 'June 2026',
    unitsConsumed: 214,
    consumerStatus: 'Non-Protected (Crossed 200)',
    peakUnits: 58,
    offPeakUnits: 156,
    totalPayable: 8240,
    dueDate: '12 Jul 2026',
    breakdown: {
      baseEnergy: 5712,
      fuelAndQta: 877,
      fixedCharges: 200,
      taxesAndDuty: 1451,
    },
    riskLevel: 'high',
    summaries: {
      en: 'You used 214 units — just 14 units over the 200-unit Protected limit. Crossing that line shifted your entire bill to higher non-protected slabs and added taxes. Cutting ~20 minutes/day of ironing and water motor use next month brings you safely back under 200.',
      romanUrdu: 'Aap ne is mahine 214 units istemal kiye — sirf 14 units 200 ki protected limit se zyada. Sirf 14 extra units ki wajah se poora bill mehangay slab par chala gaya aur tax bhi barh gaya. Agle mahine rozana iron aur motor 20 minute kam chalanay se bill seedha 200 se neeche aa jayega.',
      urdu: 'آپ نے اس مہینے 214 یونٹ استعمال کیے جو 200 یونٹ کی محفوظ حد سے صرف 14 یونٹ زیادہ ہیں۔ ان 14 اضافی یونٹس کی وجہ سے پورا بل مہنگے سلیب میں چلا گیا۔ اگلے مہینے استری اور موٹر روزانہ 20 منٹ کم چلانے سے آپ کا بل کافی کم ہو سکتا ہے۔',
    },
    topActions: [
      'Reduce clothes iron & water pump run time by ~20 min/day (-18 units/mo).',
      'Shift laundry and ironing outside the 6:00 PM – 10:00 PM peak window.',
      'Check fridge door rubber seal so the compressor stops over-running.',
    ],
  },
  {
    id: 'sample-summer',
    label: 'Sample 2 — 468 Units (Heavy Summer AC)',
    provider: 'K-Electric (Sample)',
    billingMonth: 'July 2026',
    unitsConsumed: 468,
    consumerStatus: 'Non-Protected (401–500 Slab)',
    peakUnits: 162,
    offPeakUnits: 306,
    totalPayable: 23180,
    dueDate: '14 Aug 2026',
    breakdown: {
      baseEnergy: 16620,
      fuelAndQta: 1919,
      fixedCharges: 500,
      taxesAndDuty: 4141,
    },
    riskLevel: 'critical',
    summaries: {
      en: 'High evening AC load pushed 162 units into peak hours and landed you in the 401–500 unit slab. Taxes and fuel adjustments alone make up Rs. 6,060 of this bill. Raising the AC from 22°C to 26°C alongside a ceiling fan can drop your next bill back below 400 units.',
      romanUrdu: 'Sham ke waqt AC zyada chalne se 162 units peak hours me gaye aur bill 401–500 walay mehangay slab me chala gaya. Sirf taxes aur fuel charges Rs. 6,060 hain. AC ko 22°C ke bajaye 26°C par pankhay ke sath chalayein to agla bill 400 units se neeche aa sakta hai.',
      urdu: 'شام کے وقت اے سی زیادہ چلنے کی وجہ سے 162 یونٹ پیک آورز میں شمار ہوئے اور بل 401 سے 500 یونٹ کے مہنگے سلیب میں چلا گیا۔ صرف ٹیکس اور فیول چارجز 6,060 روپے ہیں۔ اے سی 26 ڈگری پر پنکھے کے ساتھ چلانے سے بڑی بچت ممکن ہے۔',
    },
    topActions: [
      'Raise 1.5-Ton inverter AC from 22°C to 26°C with ceiling fan (~-55 units/mo).',
      'Clean AC indoor mesh filter every 2 weeks for faster cooling.',
      'Pre-cool bedroom before 6:00 PM to trim evening peak consumption.',
    ],
  },
];
