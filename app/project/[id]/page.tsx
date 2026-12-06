"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import PublishButton from "../../../components/PublishButton";

type Message = {
  id: string;
  user_email: string | null;
  body: string;
  created_at: string;
};

type Task = {
  id: string;
  title: string;
  done: boolean;
};

function ProjectContent() {
  const params = useParams();
  const id = String(params?.id ?? "");
  const [title, setTitle] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");

  async function loadMessages() {
    const { data, error } = await supabase
      .from("messages")
      .select("id, user_email, body, created_at")
      .eq("idea_id", id)
      .order("created_at", { ascending: true });
    if (error) setNote("Could not load chat: " + error.message);
    else setMessages(data ?? []);
  }

  async function loadTasks() {
    const { data } = await supabase
      .from("tasks")
      .select("id, title, done")
      .eq("idea_id", id)
      .order("created_at", { ascending: true });
    setTasks(data ?? []);
  }

  useEffect(() => {
    async function start() {
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        setUserId(u.user.id);
        setEmail(u.user.email);
      }
      const { data: idea } = await supabase
        .from("ideas")
        .select("title")
        .eq("id", id)
        .single();
      setTitle(idea?.title ?? "Project");
      await loadMessages();
      await loadTasks();
      setLoading(false);
    }
    start();

    const channel = supabase
      .channel("messages-" + id)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: "idea_id=eq." + id },
        () => loadMessages()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !text.trim()) return;
    const { error } = await supabase.from("messages").insert({
      idea_id: id,
      user_id: userId,
      user_email: email,
      body: text.trim(),
    });
    if (error) setNote("Could not send: " + error.message);
    else {
      setText("");
      setNote("");
      loadMessages();
    }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !newTask.trim()) return;
    await supabase.from("tasks").insert({
      idea_id: id,
      title: newTask.trim(),
      created_by: userId,
    });
    setNewTask("");
    loadTasks();
  }

  async function toggleTask(task: Task) {
    await supabase.from("tasks").update({ done: !task.done }).eq("id", task.id);
    loadTasks();
  }

  if (loading) {
    return <main className="mx-auto max-w-2xl px-6 py-12 text-gray-500">Loading...</main>;
  }

  if (!userId) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <p className="text-gray-600">Please log in to see this project.</p>
        <a href="/login" className="mt-4 inline-block rounded-full bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600">
          Log In
        </a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-gray-600">Team chat</p>

        <h2 className="mt-8 text-xl font-semibold">Tasks</h2>
        <div className="mt-3 space-y-2">
          {tasks.length === 0 && <p className="text-sm text-gray-500">No tasks yet.</p>}
          {tasks.map((t) => (
            <label key={t.id} className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={t.done} onChange={() => toggleTask(t)} />
              <span className={t.done ? "line-through text-gray-400" : ""}>{t.title}</span>
            </label>
          ))}
        </div>
        <form onSubmit={addTask} className="mt-3 flex gap-3">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a task"
            className="flex-1 rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
          />
          <button type="submit" className="rounded-full bg-orange-500 px-6 py-2 font-semibold text-white hover:bg-orange-600">
            Add
          </button>
        </form>

        {note && <p className="mt-4 text-sm text-red-600">{note}</p>}

        <div className="mt-6 space-y-3 rounded-2xl border border-orange-100 p-4">
          {messages.length === 0 && (
            <p className="text-sm text-gray-500">No messages yet. Say hello to your team!</p>
          )}
          {messages.map((m) => (
            <div key={m.id}>
              <p className="text-xs text-orange-600">{m.user_email}</p>
              <p className="text-sm">{m.body}</p>
            </div>
          ))}
        </div>

        <form onSubmit={sendMessage} className="mt-4 flex gap-3">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message"
            className="flex-1 rounded-lg border border-orange-200 px-4 py-2 focus:border-orange-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-orange-500 px-6 py-2 font-semibold text-white hover:bg-orange-600"
          >
            Send
          </button>
        </form>

        <PublishButton ideaId={id} />
      </section>
    </main>
  );
}

export default function ProjectPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <ProjectContent />
    </Suspense>
  );
}