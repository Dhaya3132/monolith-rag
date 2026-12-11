'use client';

import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError, apiFetch } from '../../lib/api';
import type { Citation } from '../../types/rag';

export interface ChatResponse {
  sessionId: string;
  answer: string;
  citations: Citation[];
}

interface ChatComposerProps {
  disabled?: boolean;
  sessionId: string | null;
  onBusyChange: (isBusy: boolean) => void;
  onResponse: (question: string, response: ChatResponse) => void;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to send your message. Please try again.';
}

export default function ChatComposer({
  disabled = false,
  sessionId,
  onBusyChange,
  onResponse,
}: ChatComposerProps) {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading || disabled) {
      return;
    }

    setError(null);
    setIsLoading(true);
    onBusyChange(true);

    try {
      const response = await apiFetch<ChatResponse>('/chat', {
        method: 'POST',
        body: {
          question: trimmedQuestion,
          ...(sessionId ? { sessionId } : {}),
        },
      });

      onResponse(trimmedQuestion, response);
      setQuestion('');
    } catch (sendError) {
      if (sendError instanceof ApiError && sendError.status === 401) {
        router.replace('/login');
        return;
      }

      setError(getErrorMessage(sendError));
    } finally {
      setIsLoading(false);
      onBusyChange(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <div className="shrink-0 border-t border-zinc-200 bg-white px-4 py-4 sm:px-7 sm:py-5">
      <div className="mx-auto max-w-3xl">
        {isLoading && (
          <p
            aria-live="polite"
            className="mb-3 flex items-center gap-2 text-xs font-medium text-indigo-700"
          >
            <span className="size-2 animate-pulse rounded-full bg-indigo-600" />
            Searching your documents and preparing an answer...
          </p>
        )}

        {error && (
          <p
            className="mb-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        <form
          className="flex items-end gap-3 rounded-[28px] border border-zinc-300 bg-white p-2 pl-4 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10"
          onSubmit={handleSubmit}
        >
          <textarea
            aria-label="Ask your documents"
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-3 text-sm leading-5 text-zinc-900 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed"
            disabled={isLoading || disabled}
            maxLength={4000}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your documents..."
            rows={1}
            value={question}
          />
          <button
            aria-label={isLoading ? 'Generating answer' : 'Send message'}
            className="auth-primary-button grid size-10 shrink-0 place-items-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!question.trim() || isLoading || disabled}
            type="submit"
          >
            {isLoading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <svg
                aria-hidden="true"
                className="size-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 19V5m0 0 6 6m-6-6-6 6"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            )}
          </button>
        </form>

        <p className="mt-2 text-center text-[11px] text-zinc-400">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}
