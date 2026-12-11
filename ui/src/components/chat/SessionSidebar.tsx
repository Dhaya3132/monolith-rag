'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import type { ChatSession } from '../../types/rag';

interface SessionSidebarProps {
  activeSessionId: string | null;
  isBusy: boolean;
  refreshKey: number;
  onNewChat: () => void;
  onRefresh: () => void;
  onSelectSession: (sessionId: string) => void;
}

interface SessionsResponse {
  sessions: ChatSession[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to load conversations.';
}

export default function SessionSidebar({
  activeSessionId,
  isBusy,
  refreshKey,
  onNewChat,
  onRefresh,
  onSelectSession,
}: SessionSidebarProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSessions() {
      try {
        const response = await apiFetch<SessionsResponse>('/chat/sessions', {
          signal: controller.signal,
        });
        setSessions(response.sessions);
        setError(null);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(loadError));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadSessions();
    return () => controller.abort();
  }, [refreshKey]);

  return (
    <div>
      <button
        className="auth-primary-button flex h-10 w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isBusy}
        onClick={onNewChat}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="size-4"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 5v14M5 12h14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.8"
          />
        </svg>
        New Chat
      </button>

      <div className="mt-4">
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
          Recent
        </p>

        {error && (
          <div
            className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            role="alert"
          >
            <p>{error}</p>
            <button
              className="mt-2 font-semibold underline underline-offset-2"
              onClick={onRefresh}
              type="button"
            >
              Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-2" role="status" aria-label="Loading chats">
            {[0, 1, 2].map((item) => (
              <div
                className="h-10 animate-pulse rounded-full bg-zinc-200/70"
                key={item}
              />
            ))}
          </div>
        ) : sessions.length === 0 && !error ? (
          <p className="rounded-2xl px-3 py-4 text-xs leading-5 text-zinc-500">
            Your conversations will show up here.
          </p>
        ) : (
          <ul className="max-h-64 space-y-1 overflow-y-auto pr-1">
            {sessions.map((session) => (
              <li key={session.id}>
                <button
                  aria-current={
                    activeSessionId === session.id ? 'page' : undefined
                  }
                  className={`w-full truncate rounded-full px-3 py-2.5 text-left text-sm transition ${
                    activeSessionId === session.id
                      ? 'bg-indigo-100 font-medium text-indigo-900'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                  disabled={isBusy}
                  onClick={() => onSelectSession(session.id)}
                  title={session.title}
                  type="button"
                >
                  {session.title || 'New conversation'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
