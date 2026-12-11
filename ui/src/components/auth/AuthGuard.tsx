'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { ApiError } from '../../lib/api';
import { clearToken, fetchCurrentUser, getToken } from '../../lib/auth';
import type { User } from '../../types/rag';

const AuthUserContext = createContext<User | null>(null);

export function useAuthUser(): User | null {
  return useContext(AuthUserContext);
}

interface AuthGuardProps {
  children: ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    if (!getToken()) {
      router.replace('/login');
      return () => {
        isMounted = false;
      };
    }

    async function verifySession() {
      try {
        const currentUser = await fetchCurrentUser();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch (verifyError) {
        if (!isMounted) {
          return;
        }

        if (
          verifyError instanceof ApiError &&
          (verifyError.status === 401 || verifyError.status === 404)
        ) {
          clearToken();
          setUser(null);
          router.replace('/login');
          return;
        }

        setError(
          verifyError instanceof Error
            ? verifyError.message
            : 'Unable to verify your session.',
        );
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    }

    void verifySession();

    return () => {
      isMounted = false;
    };
  }, [retryCount, router]);

  function retryVerification() {
    setError(null);
    setIsChecking(true);
    setUser(null);
    setRetryCount((count) => count + 1);
  }

  if (isChecking) {
    return (
      <main
        aria-busy="true"
        aria-label="Checking your session"
        className="min-h-screen bg-zinc-50 p-5 sm:p-8"
        role="status"
      >
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-10 w-40 rounded-lg bg-zinc-200" />
          <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-10">
            <div className="h-4 w-28 rounded bg-zinc-200" />
            <div className="mt-4 h-8 w-64 max-w-full rounded bg-zinc-200" />
            <div className="mt-3 h-4 w-96 max-w-full rounded bg-zinc-100" />
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="h-28 rounded-xl bg-zinc-100" />
              <div className="h-28 rounded-xl bg-zinc-100" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-zinc-50 p-6">
        <section className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Session check
          </p>
          <h1 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
            We couldn&apos;t verify your session.
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">{error}</p>
          <button
            className="mt-6 h-11 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            onClick={retryVerification}
            type="button"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return user ? (
    <AuthUserContext.Provider value={user}>{children}</AuthUserContext.Provider>
  ) : null;
}
