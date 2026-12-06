"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function JoinButton({ ideaId }: { ideaId: string }) {
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  async function handleJoin() {
    const { data } = await supabase.auth.getUser();
    const user = data.user;

    if (!user) {
      window.location.href = "/login";
      return;
    }

    setStatus("Sending...");

    const { error } = await supabase.from("join_requests").insert({
      idea_id: ideaId,
      user_id: user.id,
      user_email: user.email,
    });

    if (error) {
      if (error.code === "23505") {
        setStatus("You already requested to join.");
        setDone(true);
      } else {
        setStatus("Something went wrong: " + error.message);
      }
    } else {
      setStatus("Request sent!");
      setDone(true);
    }
  }

  return (
    <div className="mt-6">
      <button
        onClick={handleJoin}
        disabled={done}
        className="w-full rounded-full bg-orange-500 py-2 font-semibold text-white hover:bg-orange-600 disabled:bg-gray-300"
      >
        {done ? "Requested" : "Request to Join"}
      </button>
      {status && <p className="mt-2 text-xs text-gray-500">{status}</p>}
    </div>
  );
}