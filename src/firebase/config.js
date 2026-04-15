import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth } from 'firebase/auth'

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBAfbtM2iF17x3R4Dab4yr6E5phoBx_FjQ",
  authDomain: "first-project-a5f36.firebaseapp.com",
  databaseURL: "https://first-project-a5f36-default-rtdb.firebaseio.com",
  projectId: "first-project-a5f36",
  storageBucket: "first-project-a5f36.firebasestorage.app",
  messagingSenderId: "1040537144649",
  appId: "1:1040537144649:web:5caca06a2eb947db279e98",
  measurementId: "G-5FJ3P4RTJE"
};

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
export const auth = getAuth(app)
export default app
