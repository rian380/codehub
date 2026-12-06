"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Request = {
  id: string;
  user_email: string | null;
  status: string;
  idea_id: string;
  ideas: { title: string } | null;
};

export default function DashboardPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);
  const [message, setMessage] = useState("");

  async function loadRequests() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setLoggedIn(false);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("join_requests")
      .select("id, user_email, status, idea_id, ideas(title)")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load requests: " + error.message);
    } else {
      setRequests((data as unknown as Request[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function updateStatus(id: string, status: string) {
  setMessage("Updating...");
  const { data, error } = await supabase
    .from("join_requests")
    .update({ status })
    .eq("id", id)
    .select();

  if (error) {
    setMessage("Could not update: " + error.message);
  } else if (!data || data.length === 0) {
    setMessage("Nothing was updated. You may not own this idea.");
  } else {
    setMessage("");
    loadRequests();
  }
}

  if (loading) {
    return <main className="mx-auto max-w-3xl px-6 py-12 text-gray-500">Loading...</main>;
  }

  if (!loggedIn) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-4 text-gray-600">Please log in to see your requests.</p>
        <a href="/login" className="mt-6 inline-block rounded-full bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600">
          Log In
        </a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold">Join Requests</h1>
        <p className="mt-2 text-gray-600">Requests to join your ideas, and the ones you have sent.</p>

        {message && <p className="mt-4 text-red-600">{message}</p>}
        {requests.length === 0 && <p className="mt-6 text-gray-500">No requests yet.</p>}

        <div className="mt-8 space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-2xl border border-orange-100 p-5">
              <div>
                <p className="font-semibold">{r.ideas?.title ?? "Untitled idea"}</p>
                <p className="text-sm text-gray-600">From: {r.user_email}</p>
                <p className="mt-1 text-xs text-orange-600">Status: {r.status}</p>
                {r.status === "accepted" && (
  <a
    href={"/project/" + r.idea_id}
    className="mt-2 inline-block text-sm font-semibold text-orange-500 hover:underline"
  >
    Open project →
  </a>
)}

              </div>
              {r.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(r.id, "accepted")}
                    className="rounded-full bg-orange-500 px-4 py-1 text-sm font-semibold text-white hover:bg-orange-600"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => updateStatus(r.id, "declined")}
                    className="rounded-full border border-orange-500 px-4 py-1 text-sm font-semibold text-orange-500 hover:bg-orange-50"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}