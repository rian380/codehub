"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  async function handleSignUp() {
  setStatus("Creating account...");
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    setStatus("Error: " + error.message);
  } else if (data.session) {
    setStatus("Account created! You are signed in.");
  } else {
    setStatus("Almost there! Check your email and click the confirmation link, then log in.");
  }
}

  async function handleLogIn() {
    setStatus("Logging in...");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setStatus(error ? "Error: " + error.message : "Welcome back!");
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">

      <section className="mx-auto max-w-md px-6 py-12">
        <h1 className="text-3xl font-bold">Join CodeHub</h1>
        <p className="mt-2 text-gray-600">Sign up or log in to build with others.</p>

        <div className="mt-8 space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (at least 6 characters)"
            className="w-full rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
          />
          <div className="flex gap-3">
            <button
              onClick={handleSignUp}
              className="flex-1 rounded-full bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Sign Up
            </button>
            <button
              onClick={handleLogIn}
              className="flex-1 rounded-full border border-orange-500 py-3 font-semibold text-orange-500 hover:bg-orange-50"
            >
              Log In
            </button>
          </div>
          {status && <p className="text-sm text-gray-600">{status}</p>}
        </div>
      </section>
    </main>
  );
}