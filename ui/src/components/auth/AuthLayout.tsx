import type { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export default function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-white p-3 sm:p-5 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1440px] grid-cols-1 overflow-hidden rounded-[30px] border border-zinc-200 bg-white shadow-sm sm:min-h-[calc(100vh-2.5rem)] lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[1fr_0.95fr]">
        <section className="auth-fade-in flex flex-col px-6 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-12 xl:px-20">
          

          <div className="flex flex-1 items-center py-12 sm:py-16 lg:py-10">
            <div className="mx-auto w-full max-w-[420px]">
              <p className="auth-fade-in auth-fade-in-delay mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
                Your workspace awaits
              </p>
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-zinc-950 sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-600">
                {description}
              </p>

              <div className="mt-8">{children}</div>

              <div className="mt-7 border-t border-zinc-200 pt-6 text-sm text-zinc-600">
                {footer}
              </div>
            </div>
          </div>

          <p className="text-xs text-zinc-400">
            © Monolith RAG
          </p>
        </section>

        <aside className="auth-banner-gradient auth-fade-in auth-fade-in-delay-long relative flex min-h-[300px] flex-col justify-between overflow-hidden px-7 py-8 text-white sm:px-10 sm:py-10 lg:min-h-0 lg:px-12 lg:py-14 xl:px-16 xl:py-16">
          <div
            aria-hidden="true"
            className="auth-banner-orb absolute -right-24 -top-24 size-80 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(135deg,transparent_0%,rgba(255,255,255,0.035)_48%,transparent_100%)]"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white/90">
              <span className="size-1.5 rounded-full bg-white" />
              Private by design
            </span>
          </div>

          <div className="relative max-w-lg py-10 lg:py-0">
            <p className="mb-5 text-sm font-medium tracking-wide text-white/75">
              A clearer way to work with your knowledge
            </p>
            <h2 className="max-w-[13ch] text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-5xl xl:text-6xl">
              Every document. One clear answer.
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-white/85 sm:text-base">
              Find what matters across your files, with answers grounded in
              your own documents.
            </p>
          </div>

          <div className="relative flex flex-wrap gap-2">
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-2 text-[10px] font-medium tracking-[0.12em] text-white/90">
              SOURCE-LED ANSWERS
            </span>
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-2 text-[10px] font-medium tracking-[0.12em] text-white/90">
              YOUR DOCUMENTS ONLY
            </span>
          </div>
        </aside>
      </div>
    </main>
  );
}
