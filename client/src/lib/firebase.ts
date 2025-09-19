import { initializeApp } from "firebase/app";
import { getAuth, signInWithRedirect, GoogleAuthProvider, getRedirectResult, signOut } from "firebase/auth";

// Check if Firebase is properly configured
const hasFirebaseConfig = import.meta.env.VITE_FIREBASE_API_KEY && 
                         import.meta.env.VITE_FIREBASE_PROJECT_ID && 
                         import.meta.env.VITE_FIREBASE_APP_ID;

let app: any = null;
let auth: any = null;

if (hasFirebaseConfig) {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch (error) {
    console.warn('Firebase initialization failed:', error);
  }
}

export { auth };

const provider = hasFirebaseConfig ? new GoogleAuthProvider() : null;

export const signInWithGoogle = () => {
  if (!auth || !provider) {
    console.warn('Firebase not configured. Authentication unavailable.');
    return Promise.reject(new Error('Firebase not configured'));
  }
  return signInWithRedirect(auth, provider);
};

export const handleRedirectResult = () => {
  if (!auth) {
    return Promise.resolve(null);
  }
  return getRedirectResult(auth);
};

export const signOutUser = () => {
  if (!auth) {
    return Promise.resolve();
  }
  return signOut(auth);
};

export const getCurrentUserToken = async () => {
  if (!auth || !auth.currentUser) {
    return null;
  }
  const user = auth.currentUser;
  if (user) {
    return await user.getIdToken();
  }
  return null;
};
