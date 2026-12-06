"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import JoinButton from "../../components/JoinButton";
import AdminDelete from "../../components/AdminDelete";


export default  function BrowsePage() {
 const [ideas, setIdeas] = useState<any[]>([]);
const [error, setError] = useState<{ message: string } | null>(null);

useEffect(() => {
  supabase
    .from("ideas")
    .select("*")
    .order("created_at", { ascending: false })
    .then(({ data, error }) => {
      setIdeas(data ?? []);
      setError(error);
    });
}, []);

  return (
    <main className="min-h-screen bg-white text-gray-900">

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-3xl font-bold">Browse Ideas</h1>
        <p className="mt-2 text-gray-600">Find a project and join the team.</p>

        {error && <p className="mt-6 text-red-600">Could not load ideas: {error.message}</p>}

        {ideas && ideas.length === 0 && (
          <p className="mt-6 text-gray-500">No ideas yet. Be the first to post one!</p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {ideas?.map((idea) => (
            <div key={idea.id} className="rounded-2xl border border-orange-100 p-6 shadow-sm">
              <h2 className="text-xl font-semibold">{idea.title}</h2>
              <p className="mt-2 text-sm text-gray-600">{idea.description}</p>
              <p className="mt-3 text-xs text-gray-400">Posted by {idea.owner_email ?? "a community member"}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {idea.roles?.map((role: string) => (
                  <span key={role} className="rounded-full bg-orange-50 px-3 py-1 text-xs text-orange-600">
                    {role}
                  </span>
                ))}
              </div>
             <JoinButton ideaId={idea.id} />
             <AdminDelete ideaId={idea.id} />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}