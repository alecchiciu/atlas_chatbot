// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBuEn-pbQdTZrL6l4420baXp96jffX0Pxo",
  authDomain: "atlas-chatbot-159ad.firebaseapp.com",
  projectId: "atlas-chatbot-159ad",
  storageBucket: "atlas-chatbot-159ad.firebasestorage.app",
  messagingSenderId: "485978209809",
  appId: "1:485978209809:web:cc3fc35cf6751385113bb0",
  measurementId: "G-4JVXYDB85C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : (undefined as any);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, analytics, firebaseConfig, auth, googleProvider };

