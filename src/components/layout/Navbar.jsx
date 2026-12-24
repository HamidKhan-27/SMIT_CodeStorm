import { Zap, ShieldCheck, LogIn, LogOut, Eye, Clock, Calculator, ScanLine } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { id: 'schedule', label: 'Schedule', icon: Clock },
  { id: 'estimator', label: 'Estimator', icon: Calculator },
  { id: 'scanner', label: 'Bill X-Ray', icon: ScanLine },
];

export default function Navbar({ activeTab, onTabChange, onOpenAuth }) {
  const { user, isVerified, isAnonymous, isAdmin, signOutUser } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange('schedule')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-grid/30 bg-amber-soft text-amber-grid">
            <Zap className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold leading-none tracking-tight text-ink-primary">
              Bijli Buddy
            </p>
            <p className="mt-1 text-[11px] leading-none text-ink-muted">Karachi Energy Grid</p>
          </div>
        </button>

        {/* Desktop Nav Tabs */}
        <nav className="hidden items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1 md:flex">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-surface-elevated text-amber-grid shadow-sm'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Auth Status */}
        <div className="flex items-center gap-2.5">
          {isVerified ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-emerald-safe/30 bg-emerald-soft px-3 py-1 text-xs font-medium text-emerald-safe sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{user?.displayName || user?.email?.split('@')[0]}</span>
                {isAdmin && (
                  <span className="ml-1 rounded bg-emerald-safe/20 px-1.5 py-0.5 text-[10px]">
                    Admin
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={signOutUser}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink-primary"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : isAnonymous ? (
            <>
              <span className="hidden items-center gap-1.5 rounded-full border border-border-strong bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary sm:inline-flex">
                <Eye className="h-3 w-3" />
                Guest
              </span>
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-grid px-3 py-1.5 text-xs font-semibold text-[#0B0F14] transition hover:brightness-110"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-grid px-3.5 py-1.5 text-xs font-semibold text-[#0B0F14] transition hover:brightness-110"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign in
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom-Friendly Sub Nav */}
      <nav className="grid grid-cols-3 border-t border-border-subtle bg-surface/90 md:hidden">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition ${
                active
                  ? 'border-b-2 border-amber-grid text-amber-grid'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
