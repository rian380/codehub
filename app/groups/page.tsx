"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Group = {
  id: string;
  name: string;
  description: string | null;
  group_members: { user_id: string }[];
};

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | undefined>();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [note, setNote] = useState("");

  async function loadGroups() {
    const { data, error } = await supabase
      .from("groups")
      .select("id, name, description, group_members(user_id)")
      .order("created_at", { ascending: false });
    if (error) setNote("Could not load groups: " + error.message);
    else setGroups((data as unknown as Group[]) ?? []);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setEmail(data.user?.email);
    });
    loadGroups();
  }, []);

  async function createGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    const { data, error } = await supabase
      .from("groups")
      .insert({ name: name.trim(), description: description.trim(), created_by: userId })
      .select()
      .single();
    if (error) {
      setNote("Could not create group: " + error.message);
      return;
    }
    await supabase.from("group_members").insert({
      group_id: data.id,
      user_id: userId,
      user_email: email,
    });
    setName("");
    setDescription("");
    setNote("");
    loadGroups();
  }

  async function joinGroup(groupId: string) {
    if (!userId) {
      window.location.href = "/login";
      return;
    }
    const { error } = await supabase
      .from("group_members")
      .insert({ group_id: groupId, user_id: userId, user_email: email });
    if (error) setNote("Could not join: " + error.message);
    else loadGroups();
  }

  async function leaveGroup(groupId: string) {
    if (!userId) return;
    await supabase
      .from("group_members")
      .delete()
      .eq("group_id", groupId)
      .eq("user_id", userId);
    loadGroups();
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-3xl font-bold">Groups</h1>
        <p className="mt-2 text-gray-600">Find people who share your language or interest.</p>

        {note && <p className="mt-4 text-sm text-red-600">{note}</p>}

        {userId && (
          <form onSubmit={createGroup} className="mt-8 flex flex-col gap-3 rounded-2xl border border-orange-100 p-4">
            <h2 className="text-lg font-semibold">Start a group</h2>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group name, e.g. Python Builders"
              className="rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this group about?"
              className="rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              className="self-start rounded-full bg-orange-500 px-6 py-2 font-semibold text-white hover:bg-orange-600"
            >
              Create Group
            </button>
          </form>
        )}

        {groups.length === 0 && <p className="mt-6 text-gray-500">No groups yet. Start the first one!</p>}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {groups.map((g) => {
            const isMember = g.group_members.some((m) => m.user_id === userId);
            return (
              <div key={g.id} className="rounded-2xl border border-orange-100 p-6 shadow-sm">
                <h2 className="text-xl font-semibold">{g.name}</h2>
                <p className="mt-2 text-sm text-gray-600">{g.description}</p>
                <p className="mt-3 text-xs text-gray-400">{g.group_members.length} members</p>
                {isMember ? (
                  <button
                    onClick={() => leaveGroup(g.id)}
                    className="mt-4 w-full rounded-full border border-orange-500 py-2 font-semibold text-orange-500 hover:bg-orange-50"
                  >
                    Leave
                  </button>
                ) : (
                  <button
                    onClick={() => joinGroup(g.id)}
                    className="mt-4 w-full rounded-full bg-orange-500 py-2 font-semibold text-white hover:bg-orange-600"
                  >
                    Join
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}