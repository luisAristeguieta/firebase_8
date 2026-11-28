import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBqNsg5CfvRDRfhkLoLvZa9eAq7D67NMf4",
    authDomain: "vehiculos-b1b9d.firebaseapp.com",
    projectId: "vehiculos-b1b9d",
    storageBucket: "vehiculos-b1b9d.firebasestorage.app",
    messagingSenderId: "905041304763",
    appId: "1:905041304763:web:b7c99050674ad428cd1d9e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app); 