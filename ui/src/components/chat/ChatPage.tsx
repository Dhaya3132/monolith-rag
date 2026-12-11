'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../lib/api';
import type {
  ChatMessage,
  ChatSession,
  Citation,
  DocumentItem,
} from '../../types/rag';
import CitationDrawer from './CitationDrawer';
import ChatComposer, { type ChatResponse } from './ChatComposer';
import ChatMessageList from './ChatMessageList';
import SessionSidebar from './SessionSidebar';

interface SessionMessagesResponse {
  session: Pick<ChatSession, 'id' | 'title'>;
  messages: ChatMessage[];
}

interface DocumentsResponse {
  documents: DocumentItem[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to load this conversation. Please try again.';
}

export default function ChatPage() {
  const [hasDocuments, setHasDocuments] = useState<boolean | null>(null);
  const [documentLoadError, setDocumentLoadError] = useState<string | null>(
    null,
  );
  const [sessionRefreshKey, setSessionRefreshKey] = useState(0);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(
    null,
  );
  const [isSending, setIsSending] = useState(false);
  const historyRequestId = useRef(0);

  useEffect(() => {
    const controller = new AbortController();

    async function checkDocuments() {
      try {
        const response = await apiFetch<DocumentsResponse>('/documents', {
          signal: controller.signal,
        });
        setHasDocuments(response.documents.length > 0);
        setDocumentLoadError(null);
      } catch (error) {
        if (!controller.signal.aborted) {
          setHasDocuments(false);
          setDocumentLoadError(getErrorMessage(error));
        }
      }
    }

    void checkDocuments();
    return () => controller.abort();
  }, []);

  const handleNewChat = useCallback(() => {
    if (isSending || isLoadingHistory) {
      return;
    }

    historyRequestId.current += 1;
    setActiveSessionId(null);
    setMessages([]);
    setHistoryError(null);
    setSelectedCitation(null);
  }, [isLoadingHistory, isSending]);

  async function handleSelectSession(sessionId: string) {
    if (isSending || isLoadingHistory) {
      return;
    }

    const requestId = ++historyRequestId.current;
    setActiveSessionId(sessionId);
    setMessages([]);
    setHistoryError(null);
    setSelectedCitation(null);
    setIsLoadingHistory(true);

    try {
      const response = await apiFetch<SessionMessagesResponse>(
        `/chat/sessions/${encodeURIComponent(sessionId)}/messages`,
      );
      if (requestId === historyRequestId.current) {
        setMessages(response.messages);
      }
    } catch (error) {
      if (requestId === historyRequestId.current) {
        setHistoryError(getErrorMessage(error));
      }
    } finally {
      if (requestId === historyRequestId.current) {
        setIsLoadingHistory(false);
      }
    }
  }

  const handleChatResponse = useCallback(
    (question: string, response: ChatResponse) => {
      const createdAt = new Date().toISOString();
      const newMessages: ChatMessage[] = [
        {
          id: crypto.randomUUID(),
          role: 'USER',
          content: question,
          citations: [],
          created_at: createdAt,
        },
        {
          id: crypto.randomUUID(),
          role: 'ASSISTANT',
          content: response.answer,
          citations: response.citations,
          created_at: createdAt,
        },
      ];

      setActiveSessionId(response.sessionId);
      setMessages((currentMessages) => [...currentMessages, ...newMessages]);
      setSelectedCitation(null);
      setSessionRefreshKey((key) => key + 1);
    },
    [],
  );

  const isSidebarBusy = isSending || isLoadingHistory;

  return (
    <div className="grid min-h-full grid-cols-1 xl:h-full xl:min-h-0 xl:grid-cols-[230px_minmax(0,1fr)_288px]">
      <aside className="max-h-[34vh] overflow-y-auto border-b border-zinc-200 bg-zinc-50/70 p-3 sm:p-4 xl:max-h-none xl:min-h-0 xl:border-b-0 xl:border-r">
        <div className="mb-3 px-2">
          <p className="text-xs font-semibold text-zinc-900">Conversations</p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Your private chat history
          </p>
        </div>
        <SessionSidebar
          activeSessionId={activeSessionId}
          isBusy={isSidebarBusy}
          onNewChat={handleNewChat}
          onRefresh={() => setSessionRefreshKey((key) => key + 1)}
          onSelectSession={(sessionId) => void handleSelectSession(sessionId)}
          refreshKey={sessionRefreshKey}
        />
      </aside>

      <main className="flex min-h-[72vh] min-w-0 flex-col bg-white xl:min-h-0">
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-zinc-100 px-5 sm:px-7">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-zinc-950">
              Document assistant
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              {activeSessionId ? 'Conversation' : 'New conversation'}
            </p>
          </div>
          <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-[10px] font-medium text-indigo-700 sm:inline-flex">
            Answers with sources
          </span>
        </header>

        {documentLoadError && (
          <div
            className="mx-4 mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700 sm:mx-7"
            role="alert"
          >
            Document library status could not be checked: {documentLoadError}
          </div>
        )}

        {hasDocuments === false && !documentLoadError && (
          <div className="mx-4 mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs leading-5 text-indigo-900 sm:mx-7">
            No documents uploaded yet. Use Upload in the sidebar to add a PDF
            or TXT file.
          </div>
        )}

        <ChatMessageList
          error={historyError}
          hasDocuments={hasDocuments}
          isLoading={isLoadingHistory}
          messages={messages}
          onCitationSelect={setSelectedCitation}
          onRetry={
            activeSessionId
              ? () => void handleSelectSession(activeSessionId)
              : undefined
          }
        />

        <ChatComposer
          disabled={isLoadingHistory}
          onBusyChange={setIsSending}
          onResponse={handleChatResponse}
          sessionId={activeSessionId}
        />
      </main>

      <aside className="border-t border-zinc-200 bg-white xl:min-h-0 xl:overflow-y-auto xl:border-l xl:border-t-0">
        <CitationDrawer
          citation={selectedCitation}
          onClear={() => setSelectedCitation(null)}
        />
      </aside>
    </div>
  );
}
