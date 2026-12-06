export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-5xl font-bold leading-tight">
          Don't build alone. <span className="text-orange-500">Build together.</span>
        </h1>
        <p className="mt-6 text-lg text-gray-600">
          Share your project idea, find teammates with the skills you need,
          and ship something great as a team.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href="/browse"
            className="rounded-full bg-orange-500 px-8 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Find a Team
          </a>
          <a
            href="/post"
            className="rounded-full border border-orange-500 px-8 py-3 font-semibold text-orange-500 hover:bg-orange-50"
          >
            Post Your Idea
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-24 md:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 p-6">
          <h2 className="text-lg font-semibold text-orange-500">1. Share an idea</h2>
          <p className="mt-2 text-sm text-gray-600">Post what you want to build and the roles you need.</p>
        </div>
        <div className="rounded-2xl border border-orange-100 p-6">
          <h2 className="text-lg font-semibold text-orange-500">2. Form a team</h2>
          <p className="mt-2 text-sm text-gray-600">Review join requests and accept the right people.</p>
        </div>
        <div className="rounded-2xl border border-orange-100 p-6">
          <h2 className="text-lg font-semibold text-orange-500">3. Ship it</h2>
          <p className="mt-2 text-sm text-gray-600">Chat, track tasks, then publish to the Showcase.</p>
        </div>
      </section>

      <footer className="border-t border-orange-100 py-6 text-center text-sm text-gray-500">
        CodeHub, built by the community, for the community.
      </footer>
    </main>
  );
}