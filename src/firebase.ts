import { getFirestore } from "firebase/firestore";
import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAApcNeOcbSPB31mEn85D-euICXchkCdpo",
  authDomain: "beverageshop-86a00.firebaseapp.com",
  projectId: "beverageshop-86a00",
  storageBucket: "beverageshop-86a00.firebasestorage.app",
  messagingSenderId: "722976804540",
  appId: "1:722976804540:web:ef29552d36af705ec10ab9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default db;
