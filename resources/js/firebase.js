// resources/js/firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import {
  getFirestore,
  enableIndexedDbPersistence
} from "firebase/firestore";

// ================= FIREBASE CONFIG =================
const firebaseConfig = {
  apiKey: "AIzaSyBQz2W9BCxr-9lMljkiVcuCt5oUjZi3pzo",
  authDomain: "test-sempro-realtime.firebaseapp.com",
  databaseURL: "https://test-sempro-realtime-default-rtdb.firebaseio.com",
  projectId: "test-sempro-realtime",
  storageBucket: "test-sempro-realtime.firebasestorage.app",
  messagingSenderId: "860497686470",
  appId: "1:860497686470:web:0d44ec212bb13dddc00cc7"
};

// ================= INIT APP =================
const app = initializeApp(firebaseConfig);

// ================= REALTIME DATABASE =================
export const db = getDatabase(app);

// ================= FIRESTORE =================
export const firestore = getFirestore(app);

// === ENABLE OFFLINE PERSISTENCE (WAJIB UNTUK PWA) ===
enableIndexedDbPersistence(firestore).catch((err) => {
  console.warn("Firestore persistence error:", err.code);
});
