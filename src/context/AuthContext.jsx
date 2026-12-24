import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../config/firebase';
import { getFriendlyAuthError } from '../utils/authErrors';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminRole = useCallback(async (firebaseUser) => {
    if (!db || !firebaseUser || !firebaseUser.emailVerified) {
      setIsAdmin(false);
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
      setIsAdmin(snap.exists());
    } catch {
      // Non-admin users may be denied reading /admins — treat silently as standard user
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await checkAdminRole(firebaseUser);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [checkAdminRole]);

  const signUpWithEmail = useCallback(async ({ name, email, password }) => {
    if (!auth) throw new Error('Firebase is not configured.');
    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim().toLowerCase();

    if (trimmedName.length < 2) {
      throw new Error('Please enter your name (at least 2 characters).');
    }
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    try {
      const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      await updateProfile(credential.user, { displayName: trimmedName });
      await sendEmailVerification(credential.user, {
        url: window.location.origin,
      });
      setUser({ ...credential.user, displayName: trimmedName });
      return credential.user;
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }, []);

  const signInWithEmail = useCallback(async ({ email, password }) => {
    if (!auth) throw new Error('Firebase is not configured.');
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        (email || '').trim().toLowerCase(),
        password
      );
      return credential.user;
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) throw new Error('Firebase is not configured.');
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return credential.user;
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }, []);

  const signInAsGuest = useCallback(async () => {
    if (!auth) throw new Error('Firebase is not configured.');
    try {
      const credential = await signInAnonymously(auth);
      return credential.user;
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) throw new Error('No signed-in user found.');
    try {
      await sendEmailVerification(auth.currentUser, {
        url: window.location.origin,
      });
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth?.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    if (refreshed.emailVerified) {
      // Force fresh ID token so Firestore Security Rules immediately see email_verified: true
      await refreshed.getIdToken(true);
      await checkAdminRole(refreshed);
    }
    setUser(Object.assign(Object.create(Object.getPrototypeOf(refreshed)), refreshed));
    return refreshed.emailVerified;
  }, [checkAdminRole]);

  const sendPasswordReset = useCallback(async (email) => {
    if (!auth) throw new Error('Firebase is not configured.');
    const trimmed = (email || '').trim().toLowerCase();
    if (!trimmed) throw new Error('Enter your email address first.');
    try {
      await sendPasswordResetEmail(auth, trimmed, { url: window.location.origin });
    } catch (error) {
      throw new Error(getFriendlyAuthError(error));
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  const value = useMemo(() => {
    const isAnonymous = Boolean(user?.isAnonymous);
    const isVerified = Boolean(user && !user.isAnonymous && user.emailVerified);
    const needsVerification = Boolean(user && !user.isAnonymous && !user.emailVerified);

    let authMode = 'unauthenticated';
    if (loading) authMode = 'loading';
    else if (isVerified) authMode = 'verified';
    else if (needsVerification) authMode = 'needs_verification';
    else if (isAnonymous) authMode = 'guest';

    return {
      user,
      loading,
      isAnonymous,
      isVerified,
      needsVerification,
      isAdmin,
      authMode,
      signUpWithEmail,
      signInWithEmail,
      signInWithGoogle,
      signInAsGuest,
      resendVerificationEmail,
      refreshVerificationStatus,
      sendPasswordReset,
      signOutUser,
    };
  }, [
    user,
    loading,
    isAdmin,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    signInAsGuest,
    resendVerificationEmail,
    refreshVerificationStatus,
    sendPasswordReset,
    signOutUser,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
