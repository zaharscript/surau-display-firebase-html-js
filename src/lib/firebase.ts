import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const environment = import.meta.env.DEV ? "development" : "production";

const env = import.meta.env.DEV
  ? ({
      apiKey: ["VITE_FIREBASE_DEV_API_KEY", import.meta.env["VITE_FIREBASE_DEV_API_KEY"]],
      authDomain: [
        "VITE_FIREBASE_DEV_AUTH_DOMAIN",
        import.meta.env["VITE_FIREBASE_DEV_AUTH_DOMAIN"],
      ],
      projectId: ["VITE_FIREBASE_DEV_PROJECT_ID", import.meta.env["VITE_FIREBASE_DEV_PROJECT_ID"]],
      storageBucket: [
        "VITE_FIREBASE_DEV_STORAGE_BUCKET",
        import.meta.env["VITE_FIREBASE_DEV_STORAGE_BUCKET"],
      ],
      messagingSenderId: [
        "VITE_FIREBASE_DEV_MESSAGING_SENDER_ID",
        import.meta.env["VITE_FIREBASE_DEV_MESSAGING_SENDER_ID"],
      ],
      appId: import.meta.env["VITE_FIREBASE_DEV_APP_ID"],
      measurementId: import.meta.env["VITE_FIREBASE_DEV_MEASUREMENT_ID"],
    } as const)
  : ({
      apiKey: ["VITE_FIREBASE_PROD_API_KEY", import.meta.env["VITE_FIREBASE_PROD_API_KEY"]],
      authDomain: [
        "VITE_FIREBASE_PROD_AUTH_DOMAIN",
        import.meta.env["VITE_FIREBASE_PROD_AUTH_DOMAIN"],
      ],
      projectId: [
        "VITE_FIREBASE_PROD_PROJECT_ID",
        import.meta.env["VITE_FIREBASE_PROD_PROJECT_ID"],
      ],
      storageBucket: [
        "VITE_FIREBASE_PROD_STORAGE_BUCKET",
        import.meta.env["VITE_FIREBASE_PROD_STORAGE_BUCKET"],
      ],
      messagingSenderId: [
        "VITE_FIREBASE_PROD_MESSAGING_SENDER_ID",
        import.meta.env["VITE_FIREBASE_PROD_MESSAGING_SENDER_ID"],
      ],
      appId: import.meta.env["VITE_FIREBASE_PROD_APP_ID"],
      measurementId: import.meta.env["VITE_FIREBASE_PROD_MEASUREMENT_ID"],
    } as const);

function requiredEnv([name, value]: readonly [string, string | undefined]): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(
      `Missing ${name}. Configure it in .env.local or deployment environment settings.`,
    );
  }
  return trimmed;
}

const appId = env.appId?.trim();
const measurementId = env.measurementId?.trim();

export const firebaseConfig = {
  apiKey: requiredEnv(env.apiKey),
  authDomain: requiredEnv(env.authDomain),
  projectId: requiredEnv(env.projectId),
  storageBucket: requiredEnv(env.storageBucket),
  messagingSenderId: requiredEnv(env.messagingSenderId),
  ...(appId ? { appId } : {}),
  ...(measurementId ? { measurementId } : {}),
} satisfies FirebaseOptions;

const appName = `surau-display-${environment}`;
export const firebaseApp = getApps().some((existingApp) => existingApp.name === appName)
  ? getApp(appName)
  : initializeApp(firebaseConfig, appName);
export const app = firebaseApp;
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const analytics =
  typeof window !== "undefined" && appId
    ? isSupported().then((yes) => (yes ? getAnalytics(app) : null))
    : null;

export const getFirebase = async () => ({
  app,
  auth,
  db,
});
