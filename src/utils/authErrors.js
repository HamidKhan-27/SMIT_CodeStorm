const ERROR_MAP = {
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/email-already-in-use': 'An account already exists with this email. Try signing in instead.',
  'auth/weak-password': 'Use a stronger password (at least 8 characters).',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network issue detected. Check your connection and retry.',
  'auth/popup-closed-by-user': 'Google sign-in window was closed before completing.',
  'auth/popup-blocked': 'Popup blocked by browser. Allow popups for this site and retry.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase Console.',
  'auth/account-exists-with-different-credential':
    'An account already exists using a different sign-in method.',
};

export function getFriendlyAuthError(error) {
  if (!error) return 'Something went wrong. Please try again.';
  const code = error.code || '';
  return ERROR_MAP[code] || 'Authentication failed. Please check your details and retry.';
}
