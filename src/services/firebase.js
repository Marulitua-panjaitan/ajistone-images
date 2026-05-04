import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "privatephotogalery.firebaseapp.com",
  projectId: "privatephotogalery",
  storageBucket: "privatephotogalery.firebasestorage.app",
  messagingSenderId: "312669695775",
  appId: "1:312669695775:web:bef28ca9e222f6598dca2a",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();