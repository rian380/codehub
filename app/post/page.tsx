"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function PostPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [roles, setRoles] = useState("");
  const [status, setStatus] = useState("");
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ? { id: data.user.id, email: data.user.email } : null);
      setChecking(false);
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setStatus("Posting...");

    const roleList = roles
      .split(",")
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    const { error } = await supabase.from("ideas").insert({
      title,
      description,
      roles: roleList,
      owner_id: user.id,
      owner_email: user.email,
    });

    if (error) {
      setStatus("Something went wrong: " + error.message);
    } else {
      setStatus("Idea posted!");
      setTitle("");
      setDescription("");
      setRoles("");
    }
  }

  if (checking) {
    return <main className="mx-auto max-w-xl px-6 py-12 text-gray-500">Loading...</main>;
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-6 py-12">
        <h1 className="text-3xl font-bold">Post an Idea</h1>
        <p className="mt-4 text-gray-600">You need to be logged in to post an idea.</p>
        <a
          href="/login"
          className="mt-6 inline-block rounded-full bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Log In or Sign Up
        </a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-xl px-6 py-12">
        <h1 className="text-3xl font-bold">Post an Idea</h1>
        <p className="mt-2 text-gray-600">Tell the community what you want to build.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="block text-sm font-medium">Project title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Study Buddy App"
              className="mt-2 w-full rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is the goal of your project?"
              className="mt-2 w-full rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Roles needed</label>
            <input
              type="text"
              value={roles}
              onChange={(e) => setRoles(e.target.value)}
              placeholder="e.g. React, UI Designer, Node.js"
              className="mt-2 w-full rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Post Idea
          </button>

          {status && <p className="text-sm text-gray-600">{status}</p>}
        </form>
      </section>
    </main>
  );
}