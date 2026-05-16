import { initializeApp } from "firebase/app";

import { getAuth } from "firebase/auth";

import { getFirestore } from "firebase/firestore";


const firebaseConfig = {

  apiKey: "AIzaSyDiItBeVYFZLVJPHSoTKwxGebrcdBKPJgU",

  authDomain: "propermusicplayer.firebaseapp.com",

  projectId: "propermusicplayer",

  storageBucket: "propermusicplayer.firebasestorage.app",

  messagingSenderId: "1025380914011",

  appId: "1:1025380914011:web:80bc03202c9d673d86c07e"

};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);