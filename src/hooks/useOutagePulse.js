import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

const REPORT_COOLDOWN_MS = 30_000;

/**
 * Real-time Firestore outage pulse listener.
 * Queries the latest 60 reports ordered by server timestamp (no composite index required)
 * and filters per area cleanly on the client.
 */
export function useOutagePulse(selectedAreaId) {
  const { user, isVerified } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lastSubmitAt, setLastSubmitAt] = useState(0);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return undefined;
    }

    const q = query(
      collection(db, 'outageReports'),
      orderBy('createdAt', 'desc'),
      limit(60)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
          return {
            id: docSnap.id,
            areaId: data.areaId,
            status: data.status,
            uid: data.uid,
            createdAt: ts,
          };
        });
        setReports(items);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Outage pulse listener error:', err);
        setError('Could not connect to live community pulse.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const areaReports = useMemo(
    () => reports.filter((r) => r.areaId === selectedAreaId),
    [reports, selectedAreaId]
  );

  // Evaluate recent 90-minute consensus for the selected area
  const areaConsensus = useMemo(() => {
    const cutoff = Date.now() - 90 * 60 * 1000;
    const recent = areaReports.filter((r) => r.createdAt.getTime() >= cutoff);
    if (recent.length === 0) {
      return { state: 'quiet', outCount: 0, backCount: 0, latest: areaReports[0] || null };
    }
    const outCount = recent.filter((r) => r.status === 'out').length;
    const backCount = recent.filter((r) => r.status === 'back').length;
    const latest = recent[0];
    const state =
      latest.status === 'out' && outCount >= backCount
        ? 'out'
        : latest.status === 'back' && backCount >= outCount
          ? 'back'
          : 'mixed';

    return { state, outCount, backCount, latest };
  }, [areaReports]);

  const submitReport = useCallback(
    async (areaId, status) => {
      if (!isFirebaseConfigured || !db) {
        throw new Error('Firebase is not configured.');
      }
      if (!isVerified || !user) {
        const err = new Error('AUTH_REQUIRED');
        err.code = 'AUTH_REQUIRED';
        throw err;
      }
      if (status !== 'out' && status !== 'back') {
        throw new Error('Invalid report status.');
      }

      const elapsed = Date.now() - lastSubmitAt;
      if (elapsed < REPORT_COOLDOWN_MS) {
        const waitSec = Math.ceil((REPORT_COOLDOWN_MS - elapsed) / 1000);
        throw new Error(`Please wait ${waitSec}s before sending another update.`);
      }

      setSubmitting(true);
      setError('');
      try {
        await addDoc(collection(db, 'outageReports'), {
          areaId,
          status,
          uid: user.uid,
          createdAt: serverTimestamp(),
        });
        setLastSubmitAt(Date.now());
      } catch (err) {
        console.error('Submit outage report error:', err);
        throw new Error('Report could not be saved. Verify your session and retry.');
      } finally {
        setSubmitting(false);
      }
    },
    [isVerified, user, lastSubmitAt]
  );

  return {
    reports,
    areaReports,
    areaConsensus,
    loading,
    submitting,
    error,
    submitReport,
    totalRecentCount: reports.length,
  };
}
