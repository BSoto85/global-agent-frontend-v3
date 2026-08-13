import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const envKey = (key: string) =>
  import.meta.env[`VITE_FIREBASE_${key}`] as string;

const firebaseConfig = {
  apiKey: envKey("API_KEY"),
  authDomain: envKey("AUTH_DOMAIN"),
  projectId: envKey("PROJECT_ID"),
  storageBucket: envKey("STORAGE_BUCKET"),
  messagingSenderId: envKey("MESSAGING_SENDER_ID"),
  appId: envKey("APP_ID"),
  measurementId: envKey("MEASUREMENT_ID"),
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth();
export default app;
