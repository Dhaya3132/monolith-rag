'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage, Citation } from '../../types/rag';

interface ChatMessageListProps {
  hasDocuments: boolean | null;
  isLoading: boolean;
  messages: ChatMessage[];
  error: string | null;
  onRetry?: () => void;
  onCitationSelect: (citation: Citation) => void;
}

export default function ChatMessageList({
  hasDocuments,
  isLoading,
  messages,
  error,
  onRetry,
  onCitationSelect,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, [messages]);

  if (isLoading) {
    return (
      <div
        aria-label="Loading conversation"
        className="flex-1 space-y-5 overflow-y-auto px-5 py-8 sm:px-8"
        role="status"
      >
        <div className="ml-auto h-16 w-2/3 animate-pulse rounded-[24px] bg-zinc-100" />
        <div className="h-28 w-4/5 animate-pulse rounded-[24px] bg-zinc-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid flex-1 place-items-center px-6 py-10">
        <div className="max-w-sm text-center">
          <p className="text-sm font-medium text-zinc-900">
            Couldn&apos;t load this conversation
          </p>
          <p className="mt-2 text-sm leading-6 text-zinc-500">{error}</p>
          {onRetry && (
            <button
              className="mt-4 rounded-full border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
              onClick={onRetry}
              type="button"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="grid flex-1 place-items-center overflow-y-auto px-6 py-10">
        <div className="max-w-md text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-indigo-50 text-indigo-700">
            <svg
              aria-hidden="true"
              className="size-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M7 9h10M7 13h6m-8 7 3.2-3H18a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v11a3 3 0 0 0 2 3Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          </div>
          <h2 className="mt-5 text-lg font-semibold tracking-tight text-zinc-950">
            {hasDocuments === null
              ? 'Checking your library...'
              : hasDocuments
                ? 'Ask your documents'
                : 'Start with a document'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            {hasDocuments === null
              ? 'Loading your document workspace.'
              : hasDocuments
                ? 'Ask a question and get an answer grounded in your uploaded files.'
                : 'Open Upload in the sidebar to add a PDF or TXT file. Your document library will appear there.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label="Conversation messages"
      className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
      role="log"
    >
      <div className="mx-auto max-w-3xl space-y-8">
        {messages.map((message) =>
          message.role === 'USER' ? (
            <div className="flex justify-end" key={message.id}>
              <p className="max-w-[85%] whitespace-pre-wrap rounded-[24px] rounded-br-md bg-indigo-600 px-5 py-3.5 text-sm leading-6 text-white">
                {message.content}
              </p>
            </div>
          ) : (
            <article className="flex gap-3" key={message.id}>
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                M
              </div>
              <div className="min-w-0 flex-1 pt-1">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-indigo-700">
                  {message.citations.length > 0
                    ? 'Grounded answer'
                    : 'Document assistant'}
                </p>
                <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-800">
                  {message.content}
                </div>

                {message.citations.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-xs font-medium text-zinc-500">
                      Sources
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {message.citations.map((citation) => (
                        <button
                          className="max-w-full truncate rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-800 transition hover:border-indigo-400 hover:bg-indigo-100"
                          key={citation.chunkId}
                          onClick={() => onCitationSelect(citation)}
                          title={`${citation.documentName}, page ${citation.pageNumber}`}
                          type="button"
                        >
                          {citation.documentName} · p. {citation.pageNumber}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ),
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
