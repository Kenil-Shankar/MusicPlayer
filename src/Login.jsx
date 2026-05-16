import React, { useState } from "react";

import {

  signInWithEmailAndPassword,

  createUserWithEmailAndPassword

} from "firebase/auth";

import { auth } from "./firebase";

import "./Login.css";


const authErrorMap = {
  'email-already-in-use': 'Email already in use.',
  'invalid-email': 'Please enter a valid email address.',
  'user-not-found': 'No account found with this email.',
  'wrong-password': 'Incorrect password. Please try again.',
  'too-many-requests': 'Too many attempts. Please wait and try again later.',
  'weak-password': 'Password should be at least 6 characters.',
};

function parseFirebaseError(message) {
  if (!message || typeof message !== 'string') return 'An unexpected error occurred.';

  const match = message.match(/auth\/([a-z0-9-]+)\)?\.?$/i);
  if (!match) return message.replace(/^Firebase: Error \(|\)$/gi, '').trim();

  const code = match[1];
  return authErrorMap[code] || code.replace(/-/g, ' ');
}

export default function Login({ onAuth }) {

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [isRegister, setIsRegister] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    setError("");

    try {

      let userCredential;

      if (isRegister) {

        userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      } else {

        userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      }

      onAuth(userCredential.user);

    } catch (err) {

      setError(parseFirebaseError(err.message));

    }

    setLoading(false);

  };


  return (

    <div className="login-page">

      <form className="login-box" onSubmit={handleSubmit}>

        <h1>🎵 Music Player</h1>

        <h2>{isRegister ? "Register" : "Login"}</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">

          {loading
            ? "Please wait..."
            : isRegister
            ? "Register"
            : "Login"}

        </button>

        <p
          className="switch-text"
          onClick={() => setIsRegister(!isRegister)}
        >

          {isRegister
            ? "Already have an account? Login"
            : "Don't have an account? Register"}

        </p>

        {error && <div className="error">{error}</div>}

      </form>

    </div>

  );

}