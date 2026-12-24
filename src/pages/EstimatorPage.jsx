import { useEffect, useMemo, useState } from 'react';
import { Calculator, Plus, Save, CheckCircle2, RotateCcw } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { APPLIANCE_CATALOG, getStarterAppliances } from '../data/appliances';
import { DEFAULT_TARIFF_CONFIG } from '../data/tariffs';
import {
  calculateBillBreakdown,
  calculateTotalMonthlyUnits,
  rankSavingsOpportunities,
  simulateSavingsSelection,
} from '../utils/billMath';
import SlabGauge from '../components/estimator/SlabGauge';
import ApplianceRow from '../components/estimator/ApplianceRow';
import BillBreakdownCard from '../components/estimator/BillBreakdownCard';
import SavingsSimulator from '../components/savings/SavingsSimulator';

const STORAGE_KEY = 'bijli_buddy_appliances_v1';

function buildPreset(type) {
  if (type === 'flat') {
    return APPLIANCE_CATALOG.map((item) => ({
      ...item,
      qty:
        item.id === 'ceiling-fan'
          ? 2
          : item.id === 'refrigerator'
            ? 1
            : item.id === 'led-bulb'
              ? 4
              : item.id === 'tv-router'
                ? 1
                : 0,
      hoursPerDay: item.id === 'ceiling-fan' ? 10 : item.defaultHours,
    }));
  }
  if (type === 'heavy') {
    return APPLIANCE_CATALOG.map((item) => ({
      ...item,
      qty:
        item.id === 'inverter-ac'
          ? 1
          : item.id === 'ceiling-fan'
            ? 3
            : item.id === 'led-bulb'
              ? 6
              : item.id === 'electric-kettle'
                ? 1
                : item.defaultQty,
      hoursPerDay: item.id === 'inverter-ac' ? 6.5 : item.defaultHours,
    }));
  }
  return getStarterAppliances();
}

function loadLocalAppliances() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return getStarterAppliances();
}

export default function EstimatorPage({ tariffConfig = DEFAULT_TARIFF_CONFIG, onRequireAuth }) {
  const { user, isVerified } = useAuth();
  const [appliances, setAppliances] = useState(loadLocalAppliances);
  const [wasProtected, setWasProtected] = useState(true);
  const [enabledSavings, setEnabledSavings] = useState([]);
  const [customFormOpen, setCustomFormOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customWatts, setCustomWatts] = useState(500);
  const [customHours, setCustomHours] = useState(2);
  const [saveFeedback, setSaveFeedback] = useState('');

  // Auto-persist locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appliances));
    } catch {
      // ignore storage errors
    }
  }, [appliances]);

  // Load saved household appliances from Firestore if verified
  useEffect(() => {
    if (!isVerified || !user || !db || !isFirebaseConfigured) return;
    let active = true;

    async function loadCloudProfile() {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid, 'preferences', 'appliances'));
        if (active && snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.items) && data.items.length > 0) {
            setAppliances(data.items);
          }
          if (typeof data.wasProtected === 'boolean') {
            setWasProtected(data.wasProtected);
          }
        }
      } catch {
        // silent fallback to local state
      }
    }

    loadCloudProfile();
    return () => {
      active = false;
    };
  }, [isVerified, user]);

  const totalUnits = useMemo(() => calculateTotalMonthlyUnits(appliances), [appliances]);
  const mathOptions = useMemo(
    () => ({
      tariff: tariffConfig,
      wasProtectedLast6Months: wasProtected,
      includePeakEstimate: true,
    }),
    [tariffConfig, wasProtected]
  );

  const bill = useMemo(() => calculateBillBreakdown(totalUnits, mathOptions), [totalUnits, mathOptions]);
  const opportunities = useMemo(
    () => rankSavingsOpportunities(appliances, mathOptions),
    [appliances, mathOptions]
  );
  const simulation = useMemo(
    () => simulateSavingsSelection(appliances, enabledSavings, mathOptions),
    [appliances, enabledSavings, mathOptions]
  );

  function handleUpdateAppliance(id, patch) {
    setAppliances((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function handleRemoveAppliance(id) {
    setAppliances((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddCustom(e) {
    e.preventDefault();
    const name = customName.trim();
    const watts = Math.max(5, Math.min(10000, Number(customWatts) || 0));
    const hours = Math.max(0.1, Math.min(24, Number(customHours) || 1));
    if (!name || watts <= 0) return;

    const id = `custom-${Date.now()}`;
    setAppliances((prev) => [
      {
        id,
        name,
        category: 'Custom',
        watts,
        dutyCycle: 1,
        qty: 1,
        hoursPerDay: hours,
        peakSensitive: watts >= 700,
        note: 'Custom appliance added by household.',
        isCustom: true,
        savingAction: {
          id: `${id}-trim`,
          title: `Trim ${name} runtime by 25%`,
          subtitle: 'Reducing high-wattage daily runtime trims monthly slab load fast.',
          reductionFactor: 0.25,
          comfortImpact: 'Low',
          category: 'Habit',
        },
      },
      ...prev,
    ]);
    setCustomName('');
    setCustomWatts(500);
    setCustomHours(2);
    setCustomFormOpen(false);
  }

  function handleToggleSaving(actionId) {
    setEnabledSavings((prev) =>
      prev.includes(actionId) ? prev.filter((id) => id !== actionId) : [...prev, actionId]
    );
  }

  function handleApplyTop3() {
    setEnabledSavings(opportunities.slice(0, 3).map((item) => item.id));
  }

  async function handleSaveCloud() {
    if (!isVerified || !user) {
      onRequireAuth(
        'signin',
        'Sign in with a verified email or Google account to save your home appliances to the cloud.'
      );
      return;
    }
    try {
      await setDoc(
        doc(db, 'users', user.uid, 'preferences', 'appliances'),
        {
          items: appliances,
          wasProtected,
          projectedUnits: Math.round(totalUnits),
          projectedBillPKR: bill.totalPayable,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setSaveFeedback('Saved to your cloud profile');
      setTimeout(() => setSaveFeedback(''), 3000);
    } catch {
      setSaveFeedback('Could not save right now');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
            <Calculator className="h-3.5 w-3.5 text-amber-grid" />
            Bill Estimator &amp; Slab Shield
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">
            Estimate monthly bill &amp; protect your slab
          </h1>
          <p className="text-xs text-ink-secondary">
            Adjust your appliances below — see exact PKR impact and ROI-ranked ways to cut costs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setAppliances(buildPreset('flat'));
              setEnabledSavings([]);
            }}
            className="rounded-xl border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:text-ink-primary"
          >
            Small Flat (~140)
          </button>
          <button
            type="button"
            onClick={() => {
              setAppliances(buildPreset('cliff'));
              setEnabledSavings([]);
            }}
            className="rounded-xl border border-amber-grid/35 bg-amber-soft px-3 py-1.5 text-xs font-medium text-amber-grid transition hover:brightness-110"
          >
            Cliff Demo (~225)
          </button>
          <button
            type="button"
            onClick={() => {
              setAppliances(buildPreset('heavy'));
              setEnabledSavings([]);
            }}
            className="rounded-xl border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:text-ink-primary"
          >
            AC Home (~470)
          </button>

          <button
            type="button"
            onClick={handleSaveCloud}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-grid px-3 py-1.5 text-xs font-semibold text-[#0B0F14] transition hover:brightness-110"
          >
            {saveFeedback ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saveFeedback || 'Save Home'}
          </button>
        </div>
      </section>

      {/* Main Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Appliances Editor */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-ink-secondary">
                Protected in last 6 months?
              </span>
              <button
                type="button"
                onClick={() => setWasProtected((prev) => !prev)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  wasProtected
                    ? 'border-emerald-safe/40 bg-emerald-soft text-emerald-safe'
                    : 'border-border-strong bg-surface-elevated text-ink-secondary'
                }`}
              >
                {wasProtected ? 'Yes (≤200)' : 'No (Non-Protected)'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCustomFormOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-surface-elevated px-2.5 py-1 text-xs font-medium text-ink-primary transition hover:bg-surface-hover"
              >
                <Plus className="h-3.5 w-3.5 text-amber-grid" />
                Add Custom
              </button>
              <button
                type="button"
                onClick={() => {
                  setAppliances(getStarterAppliances());
                  setEnabledSavings([]);
                }}
                title="Reset starter appliances"
                className="rounded-lg border border-border-subtle bg-surface-elevated p-1.5 text-ink-muted transition hover:text-ink-primary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {customFormOpen && (
            <form
              onSubmit={handleAddCustom}
              className="grid gap-3 rounded-2xl border border-amber-grid/30 bg-surface p-4 sm:grid-cols-4"
            >
              <input
                type="text"
                required
                placeholder="e.g. Deep Freezer"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="rounded-xl border border-border-strong bg-surface-elevated px-3 py-2 text-xs text-ink-primary outline-none focus:border-amber-grid sm:col-span-2"
              />
              <input
                type="number"
                required
                min={5}
                max={10000}
                placeholder="Watts"
                value={customWatts}
                onChange={(e) => setCustomWatts(e.target.value)}
                className="tabular-nums-mono rounded-xl border border-border-strong bg-surface-elevated px-3 py-2 text-xs text-ink-primary outline-none focus:border-amber-grid"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  required
                  min={0.1}
                  max={24}
                  step={0.1}
                  placeholder="Hrs"
                  value={customHours}
                  onChange={(e) => setCustomHours(e.target.value)}
                  className="tabular-nums-mono w-full rounded-xl border border-border-strong bg-surface-elevated px-3 py-2 text-xs text-ink-primary outline-none focus:border-amber-grid"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-amber-grid px-3 py-2 text-xs font-semibold text-[#0B0F14]"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {appliances.map((item) => (
              <ApplianceRow
                key={item.id}
                item={item}
                totalUnits={totalUnits}
                onUpdate={handleUpdateAppliance}
                onRemove={handleRemoveAppliance}
              />
            ))}
          </div>
        </div>

        {/* Right: Sticky Gauge + Bill Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-6 lg:sticky lg:top-20">
            <SlabGauge
              bill={bill}
              afterBill={enabledSavings.length > 0 ? simulation.afterBill : null}
              wasProtectedLast6Months={wasProtected}
              threshold={tariffConfig.protectedThresholdUnits}
            />
            <BillBreakdownCard
              bill={enabledSavings.length > 0 ? simulation.afterBill : bill}
              sourceLabel={tariffConfig.sourceLabel}
            />
          </div>
        </div>
      </div>

      {/* Must-Have #3: Ranked Savings Simulator */}
      <SavingsSimulator
        opportunities={opportunities}
        enabledIds={enabledSavings}
        simulation={simulation}
        onToggle={handleToggleSaving}
        onApplyBest={handleApplyTop3}
        onClear={() => setEnabledSavings([])}
      />
    </div>
  );
}
