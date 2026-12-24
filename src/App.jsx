import { Component, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './config/firebase';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import AuthModal from './components/auth/AuthModal';
import VerifyEmailGate from './components/auth/VerifyEmailGate';
import SchedulePage from './pages/SchedulePage';
import EstimatorPage from './pages/EstimatorPage';
import ScannerPage from './pages/ScannerPage';

class TabErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-crimson-out/40 bg-crimson-soft p-6 text-sm text-ink-primary">
          <p className="font-semibold text-crimson-out">Something went wrong in this view</p>
          <p className="mt-1 text-xs text-ink-secondary">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-3 rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium"
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const AREA_STORAGE_KEY = 'bijli_buddy_area_id';

export default function App() {
  const { user, authMode, isVerified } = useAuth();
  const [activeTab, setActiveTab] = useState('schedule');
  const [authModal, setAuthModal] = useState({ open: false, mode: 'signin', reason: '' });
  const [areaId, setAreaId] = useState(() => {
    try {
      return localStorage.getItem(AREA_STORAGE_KEY) || 'north-nazimabad-h';
    } catch {
      return 'north-nazimabad-h';
    }
  });

  // Load saved area from Firestore for verified users
  useEffect(() => {
    if (!isVerified || !user || !db || !isFirebaseConfigured) return;
    let active = true;

    async function loadUserArea() {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid, 'preferences', 'home'));
        if (active && snap.exists() && snap.data().areaId) {
          setAreaId(snap.data().areaId);
        }
      } catch {
        // silent fallback to local preference
      }
    }

    loadUserArea();
    return () => {
      active = false;
    };
  }, [isVerified, user]);

  function handleAreaChange(nextAreaId) {
    setAreaId(nextAreaId);
    try {
      localStorage.setItem(AREA_STORAGE_KEY, nextAreaId);
    } catch {
      // ignore storage errors
    }
    if (isVerified && user && db && isFirebaseConfigured) {
      setDoc(
        doc(db, 'users', user.uid, 'preferences', 'home'),
        { areaId: nextAreaId, updatedAt: new Date().toISOString() },
        { merge: true }
      ).catch(() => {});
    }
  }

  function openAuth(mode = 'signin', reason = '') {
    setAuthModal({ open: true, mode, reason });
  }

  if (authMode === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-amber-grid" />
        <p className="text-xs text-ink-secondary">Initializing Bijli Buddy...</p>
      </div>
    );
  }

  // Strictly block unverified Email/Password accounts until verification link is clicked
  if (authMode === 'needs_verification') {
    return <VerifyEmailGate />;
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} onOpenAuth={openAuth} />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <TabErrorBoundary key={activeTab}>
          {activeTab === 'schedule' && (
            <SchedulePage
              areaId={areaId}
              onAreaChange={handleAreaChange}
              onRequireAuth={openAuth}
            />
          )}

          {activeTab === 'estimator' && (
            <EstimatorPage onRequireAuth={openAuth} />
          )}

          {activeTab === 'scanner' && (
            <ScannerPage onRequireAuth={openAuth} />
          )}
        </TabErrorBoundary>
      </main>

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        reason={authModal.reason}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
