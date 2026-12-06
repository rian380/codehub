"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default  function ShowcasePage() {
  const [projects, setProjects] = useState<any[]>([]);
const [error, setError] = useState<{ message: string } | null>(null);

useEffect(() => {
  supabase
    .from("ideas")
    .select("*")
    .eq("finished", true)
    .order("created_at", { ascending: false })
    .then(({ data, error }) => {
      setProjects(data ?? []);
      setError(error);
    });
}, []);

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-3xl font-bold">Showcase</h1>
        <p className="mt-2 text-gray-600">Finished projects built by the CodeHub community.</p>

        {error && <p className="mt-6 text-red-600">Could not load projects: {error.message}</p>}

        {projects && projects.length === 0 && (
          <p className="mt-6 text-gray-500">No finished projects yet. Be the first to ship one!</p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {projects?.map((p) => (
            <div key={p.id} className="rounded-2xl border border-orange-100 p-6 shadow-sm">
              <h2 className="text-xl font-semibold">{p.title}</h2>
              <p className="mt-2 text-sm text-gray-600">{p.description}</p>
              <p className="mt-3 text-xs text-gray-400">
                Built by {p.owner_email ?? "a community member"} and team
              </p>
              {p.project_url && (
                <a
                  href={p.project_url}
                  target="_blank"
                  className="mt-4 inline-block rounded-full bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  View project
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}