"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function AdminDelete({ ideaId }: { ideaId: string }) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function check() {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", u.user.id)
        .single();
      setIsAdmin(data?.role === "admin");
    }
    check();
  }, []);

  async function handleDelete() {
    if (!confirm("Delete this idea for everyone?")) return;
    const { error } = await supabase.from("ideas").delete().eq("id", ideaId);
    if (error) alert("Could not delete: " + error.message);
    else window.location.reload();
  }

  if (!isAdmin) return null;

  return (
    <button
      onClick={handleDelete}
      className="mt-3 text-xs font-semibold text-red-600 hover:underline"
    >
      Delete idea (admin)
    </button>
  );
}