import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "studio-4463412563-6a6fc",
  appId: "1:275156832457:web:828e3ee1f3cbf977343d18",
  apiKey: "AIzaSyAsZnwVw_zdN8fgQq-_XOyQlPh83zy5IZM",
  authDomain: "studio-4463412563-6a6fc.firebaseapp.com",
  messagingSenderId: "275156832457",
  storageBucket: "studio-4463412563-6a6fc.appspot.com",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
