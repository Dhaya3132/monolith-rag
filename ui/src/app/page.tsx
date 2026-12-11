import AuthGuard from '../components/auth/AuthGuard';

export default function HomePage() {
  return (
    <AuthGuard>
      <main className="min-h-screen bg-white px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              M
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.16em] text-zinc-950">
                MONOLITH
              </p>
              <p className="text-[10px] font-medium tracking-[0.2em] text-zinc-500">
                DOCUMENT INTELLIGENCE
              </p>
            </div>
          </div>

          <section className="mt-10 rounded-[30px] border border-zinc-200 bg-white p-7 shadow-sm sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              Workspace
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
              You&apos;re signed in.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-600">
              Your secure document workspace is ready. Document and chat tools
              will appear here in the next phase.
            </p>
          </section>
        </div>
      </main>
    </AuthGuard>
  );
}
