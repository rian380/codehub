"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Navbar() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogOut() {
    await supabase.auth.signOut();
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 border-b border-orange-100 md:px-8">
      <a href="/" className="text-2xl font-bold text-orange-500">CodeHub</a>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium md:gap-6">
        <a href="/browse" className="hover:text-orange-500">Browse Ideas</a>
        <a href="/post" className="hover:text-orange-500">Post an Idea</a>
        <a href="/dashboard" className="hover:text-orange-500">Dashboard</a>
        <a href="/showcase" className="hover:text-orange-500">Showcase</a>
        <a href="/groups" className="hover:text-orange-500">Groups</a>
        {email ? (
          <>
            <span className="text-gray-500">{email}</span>
            <button
              onClick={handleLogOut}
              className="rounded-full border border-orange-500 px-4 py-1 text-orange-500 hover:bg-orange-50"
            >
              Log Out
            </button>
          </>
        ) : (
          <a
            href="/login"
            className="rounded-full bg-orange-500 px-5 py-2 text-white hover:bg-orange-600"
          >
            Log In
          </a>
        )}
      </div>
    </nav>
  );
}