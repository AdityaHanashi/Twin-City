// Dummy Firebase config to prevent startup crashes.
// Real Firebase SDK throws exceptions if initialized with malformed or fake API keys.

export const firebaseConfig = {
  apiKey: "PLACEHOLDER_API_KEY",
  authDomain: "PLACEHOLDER_AUTH_DOMAIN",
  projectId: "PLACEHOLDER_PROJECT_ID",
  storageBucket: "PLACEHOLDER_STORAGE_BUCKET",
  messagingSenderId: "PLACEHOLDER_MESSAGING_SENDER_ID",
  appId: "PLACEHOLDER_APP_ID"
};

// Exporting stub objects instead of initializing the SDK
export const auth = {};
export const db = {};
