import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA1ydUlNtKr9dsB_VWujfCF65hB-AeKCoA",
  authDomain: "seva-kendra-8773f.firebaseapp.com",
  projectId: "seva-kendra-8773f",
  storageBucket: "seva-kendra-8773f.firebasestorage.app",
  messagingSenderId: "454515421158",
  appId: "1:454515421158:web:d626da11d5d9b60e01b027",
  measurementId: "G-FHR6TZEWHM"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export const GOOGLE_MAPS_API_KEY = "AIzaSyD37i3gi2kIeNoqLPBf0oXQUBpM39knaZ0";
