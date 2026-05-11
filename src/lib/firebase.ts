// ============================================
// CONFIGURACIÓN DE FIREBASE
// ============================================
// Para activar Firebase, reemplaza los valores
// del objeto firebaseConfig con tus credenciales.
// Consulta FIREBASE_CONFIG.md para instrucciones.
// ============================================

/*
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
*/

// Mientras no se configure Firebase, la app usa localStorage
export const FIREBASE_ENABLED = false;
