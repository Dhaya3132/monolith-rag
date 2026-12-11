'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthLayout from '../../components/auth/AuthLayout';
import { apiFetch } from '../../lib/api';
import { setToken } from '../../lib/auth';
import type { User } from '../../types/rag';

interface AuthResponse {
  token: string;
  user: User;
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await apiFetch<AuthResponse>('/auth/signup', {
        method: 'POST',
        auth: false,
        body: {
          ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
          email,
          password,
        },
      });

      setToken(response.token);
      router.replace('/');
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to create your account. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account."
      description="Set up your workspace and start finding clear answers in your documents."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            className="font-semibold text-indigo-600 underline decoration-indigo-200 underline-offset-4 transition hover:text-indigo-800 hover:decoration-indigo-400"
            href="/login"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label
            className="text-sm font-medium text-zinc-800"
            htmlFor="fullName"
          >
            Full name <span className="font-normal text-zinc-400">Optional</span>
          </label>
          <input
            autoComplete="name"
            className="mt-2 h-12 w-full rounded-full border border-zinc-300 bg-white px-5 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 hover:border-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            id="fullName"
            maxLength={150}
            name="fullName"
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Your name"
            type="text"
            value={fullName}
          />
        </div>

        <div>
          <label
            className="text-sm font-medium text-zinc-800"
            htmlFor="email"
          >
            Email address
          </label>
          <input
            autoComplete="email"
            className="mt-2 h-12 w-full rounded-full border border-zinc-300 bg-white px-5 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 hover:border-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            id="email"
            maxLength={255}
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </div>

        <div>
          <label
            className="text-sm font-medium text-zinc-800"
            htmlFor="password"
          >
            Password
          </label>
          <input
            autoComplete="new-password"
            className="mt-2 h-12 w-full rounded-full border border-zinc-300 bg-white px-5 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 hover:border-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            id="password"
            maxLength={128}
            minLength={8}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            required
            type="password"
            value={password}
          />
        </div>

        {error && (
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          className="auth-primary-button flex h-12 w-full items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-zinc-400"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
              Creating account...
            </span>
          ) : (
            'Create account'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
