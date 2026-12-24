const requiredFirebaseKeys = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

export const isFirebaseConfigured = requiredFirebaseKeys.every((key) => {
  const value = import.meta.env[key];
  return typeof value === 'string' && value.trim().length > 0 && !value.startsWith('your_');
});

export const isGeminiConfigured = (() => {
  const value = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof value === 'string' && value.trim().length > 0 && !value.startsWith('your_');
})();

export function getFirebaseEnv() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export function getGeminiApiKey() {
  return import.meta.env.VITE_GEMINI_API_KEY || '';
}
