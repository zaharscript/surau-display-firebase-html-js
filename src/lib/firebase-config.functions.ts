import { firebaseConfig } from "./firebase";

export const getFirebaseApiKey = async () => firebaseConfig.apiKey;
export const getFirebaseConfig = async () => firebaseConfig;
