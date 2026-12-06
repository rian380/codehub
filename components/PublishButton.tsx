"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function PublishButton({ ideaId }: { ideaId: string }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");

  async function handlePublish() {
    setStatus("Publishing...");
    const { data, error } = await supabase
      .from("ideas")
      .update({ finished: true, project_url: url.trim() || null })
      .eq("id", ideaId)
      .select();

    if (error) setStatus("Could not publish: " + error.message);
    else if (!data || data.length === 0) setStatus("Only the owner can publish this project.");
    else setStatus("Published! It is now on the Showcase.");
  }

  return (
    <div className="mt-8 rounded-2xl border border-orange-100 p-4">
      <h2 className="text-lg font-semibold">Finished the project?</h2>
      <p className="mt-1 text-sm text-gray-600">
        Add a link to the live site or repository, then publish it to the Showcase.
      </p>
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://..."
        className="mt-3 w-full rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
      />
      <button
        onClick={handlePublish}
        className="mt-3 rounded-full bg-orange-500 px-6 py-2 font-semibold text-white hover:bg-orange-600"
      >
        Publish to Showcase
      </button>
      {status && <p className="mt-2 text-sm text-gray-600">{status}</p>}
    </div>
  );
}