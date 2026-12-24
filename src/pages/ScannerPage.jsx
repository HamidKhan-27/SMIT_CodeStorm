import { useEffect, useState } from 'react';
import {
  ScanLine,
  Upload,
  Sparkles,
  Volume2,
  Square,
  AlertCircle,
  CheckCircle2,
  Save,
  FileText,
  Loader2,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { isGeminiConfigured } from '../config/env';
import { analyzeBillWithGemini } from '../config/gemini';
import { SAMPLE_BILLS } from '../data/sampleBills';
import { useAuth } from '../context/AuthContext';
import { formatPKR } from '../utils/formatters';

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'romanUrdu', label: 'Roman Urdu' },
  { id: 'urdu', label: 'اردو' },
];

export default function ScannerPage({ onRequireAuth }) {
  const { user, isVerified } = useAuth();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(SAMPLE_BILLS[0]);
  const [lang, setLang] = useState('en');
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [previewUrl]);

  function handleFileSelect(selected) {
    if (!selected) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setError('');
  }

  async function handleAnalyze() {
    if (!file) {
      setError('Upload a bill photo first, or click a sample bill below.');
      return;
    }
    setAnalyzing(true);
    setError('');
    setSaveStatus('');
    try {
      const parsed = await analyzeBillWithGemini(file);
      setResult(parsed);
    } catch (err) {
      setError(err.message || 'Could not analyze bill image.');
    } finally {
      setAnalyzing(false);
    }
  }

  function handleSpeak() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Voice readout is not supported in this browser.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = result?.summaries?.[lang] || result?.summaries?.en || '';
    if (!text) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'urdu' ? 'ur-PK' : 'en-PK';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function handleSaveScan() {
    if (!isVerified || !user || !db || !isFirebaseConfigured) {
      onRequireAuth(
        'signin',
        'Sign in with a verified email or Google account to save scanned bills to your history.'
      );
      return;
    }
    try {
      await addDoc(collection(db, 'users', user.uid, 'billScans'), {
        provider: result.provider || 'K-Electric',
        billingMonth: result.billingMonth || 'Unknown',
        unitsConsumed: Number(result.unitsConsumed) || 0,
        totalPayable: Number(result.totalPayable) || 0,
        riskLevel: result.riskLevel || 'medium',
        createdAt: serverTimestamp(),
      });
      setSaveStatus('Saved to bill history');
    } catch {
      setSaveStatus('Could not save scan');
    }
  }

  const summaryText = result?.summaries?.[lang] || result?.summaries?.en || '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
            <ScanLine className="h-3.5 w-3.5 text-amber-grid" />
            Gemini Bill Photo X-Ray
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">
            Understand any K-Electric bill in seconds
          </h1>
          <p className="text-xs text-ink-secondary">
            Upload a bill photo for a plain-language breakdown in English, Roman Urdu, or اردو with voice readout.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            isGeminiConfigured
              ? 'border-emerald-safe/30 bg-emerald-soft text-emerald-safe'
              : 'border-amber-grid/30 bg-amber-soft text-amber-grid'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isGeminiConfigured ? 'Gemini 2.5 Flash Ready' : 'Sample Demo Mode'}
        </span>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Upload + Sample Fallback */}
        <div className="space-y-5 lg:col-span-5">
          <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-strong bg-surface-elevated px-5 py-8 text-center transition hover:border-amber-grid/60">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-grid/30 bg-amber-soft text-amber-grid">
                <Upload className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-ink-primary">
                  {file ? file.name : 'Upload electricity bill photo'}
                </p>
                <p className="text-xs text-ink-muted">PNG, JPG, or WEBP from phone or desktop</p>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
            </label>

            {previewUrl && (
              <div className="overflow-hidden rounded-xl border border-border-subtle bg-canvas">
                <img
                  src={previewUrl}
                  alt="Uploaded bill preview"
                  className="max-h-56 w-full object-contain"
                />
              </div>
            )}

            <button
              type="button"
              disabled={analyzing}
              onClick={handleAnalyze}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-grid px-4 py-2.5 text-sm font-semibold text-[#0B0F14] transition hover:brightness-110 disabled:opacity-60"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing with Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Bill Photo
                </>
              )}
            </button>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-crimson-out/30 bg-crimson-soft px-3.5 py-2.5 text-xs text-crimson-out">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Instant Stage-Demo Fallback */}
            <div className="space-y-2 border-t border-border-subtle pt-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Instant Sample Bills (Demo Fallback)
              </p>
              <div className="grid gap-2">
                {SAMPLE_BILLS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setResult(sample);
                      setError('');
                      setSaveStatus('');
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                      result?.id === sample.id
                        ? 'border-amber-grid/40 bg-amber-soft text-ink-primary'
                        : 'border-border-subtle bg-surface-elevated text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-medium">
                      <FileText className="h-3.5 w-3.5 text-amber-grid" />
                      {sample.label}
                    </span>
                    <span className="tabular-nums-mono text-ink-primary">
                      {formatPKR(sample.totalPayable)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Structured X-Ray Output */}
        <div className="space-y-5 lg:col-span-7">
          {result && (
            <section className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-6">
              {/* Top Summary */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                <div>
                  <p className="text-xs text-ink-muted">
                    {result.provider} · {result.billingMonth}
                  </p>
                  <h2 className="tabular-nums-mono mt-1 text-2xl font-semibold text-amber-grid">
                    {formatPKR(result.totalPayable)}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {result.unitsConsumed} kWh · {result.consumerStatus}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveScan}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-primary transition hover:bg-surface-hover"
                >
                  {saveStatus ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-safe" />
                  ) : (
                    <Save className="h-3.5 w-3.5 text-amber-grid" />
                  )}
                  {saveStatus || 'Save Scan'}
                </button>
              </div>

              {/* 4 Charge Tiles */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <ChargeTile label="Base Energy" value={formatPKR(result.breakdown?.baseEnergy)} />
                <ChargeTile label="FCA + QTA" value={formatPKR(result.breakdown?.fuelAndQta)} />
                <ChargeTile label="Fixed" value={formatPKR(result.breakdown?.fixedCharges)} />
                <ChargeTile label="Taxes & Duty" value={formatPKR(result.breakdown?.taxesAndDuty)} />
              </div>

              {/* Language Switcher + Voice Readout */}
              <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-elevated p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1 text-xs">
                    {LANGUAGES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setLang(item.id);
                          if (speaking) {
                            window.speechSynthesis?.cancel();
                            setSpeaking(false);
                          }
                        }}
                        className={`rounded-lg px-2.5 py-1 font-medium transition ${
                          lang === item.id
                            ? 'bg-surface-elevated text-amber-grid'
                            : 'text-ink-muted hover:text-ink-primary'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleSpeak}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      speaking
                        ? 'border-crimson-out/40 bg-crimson-soft text-crimson-out'
                        : 'border-border-strong bg-surface text-ink-primary hover:bg-surface-hover'
                    }`}
                  >
                    {speaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    {speaking ? 'Stop' : 'Listen'}
                  </button>
                </div>

                <p
                  dir={lang === 'urdu' ? 'rtl' : 'ltr'}
                  className={`text-sm leading-relaxed text-ink-primary ${
                    lang === 'urdu' ? 'font-urdu text-right' : ''
                  }`}
                >
                  {summaryText}
                </p>
              </div>

              {/* Actionable Next-Month Steps */}
              {Array.isArray(result.topActions) && result.topActions.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    What to change next month
                  </h3>
                  <ul className="space-y-2">
                    {result.topActions.map((action, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-elevated px-3.5 py-2.5 text-xs text-ink-primary"
                      >
                        <span className="tabular-nums-mono font-semibold text-emerald-safe">
                          0{idx + 1}
                        </span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function ChargeTile({ label, value }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-elevated px-3.5 py-3">
      <p className="text-[11px] text-ink-muted">{label}</p>
      <p className="tabular-nums-mono mt-0.5 text-sm font-semibold text-ink-primary">{value}</p>
    </div>
  );
}
