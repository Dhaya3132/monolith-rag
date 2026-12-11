'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import type { DocumentItem } from '../../types/rag';
import { StatusBadge, VersionBadge } from '../ui/StatusBadge';

interface DocumentListProps {
  compact?: boolean;
  refreshKey: number;
  onRefresh: () => void;
  onDocumentsLoaded: (documents: DocumentItem[]) => void;
}

interface DocumentsResponse {
  documents: DocumentItem[];
}

function formatFileSize(value: number | string): string {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes < 0) {
    return 'Size unavailable';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ['KB', 'MB', 'GB'];
  let size = bytes / 1024;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to load documents. Please try again.';
}

export default function DocumentList({
  compact = false,
  refreshKey,
  onRefresh,
  onDocumentsLoaded,
}: DocumentListProps) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDocuments() {
      try {
        const response = await apiFetch<DocumentsResponse>('/documents', {
          signal: controller.signal,
        });
        setDocuments(response.documents);
        setLoadError(null);
        onDocumentsLoaded(response.documents);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadDocuments();

    return () => controller.abort();
  }, [onDocumentsLoaded, refreshKey]);

  async function handleDelete(document: DocumentItem) {
    const confirmed = window.confirm(
      `Delete "${document.original_filename}" version ${document.version}? This cannot be undone.`,
    );
    if (!confirmed) {
      return;
    }

    setDeletingId(document.id);
    setDeleteError(null);
    try {
      await apiFetch<{ deleted: boolean; id: string }>(
        `/documents/${encodeURIComponent(document.id)}`,
        { method: 'DELETE' },
      );
      onRefresh();
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  if (isLoading && documents.length === 0) {
    return (
      <div className="space-y-3" aria-label="Loading documents" role="status">
        {[0, 1].map((item) => (
          <div
            className={`animate-pulse rounded-[24px] border border-zinc-200 bg-white ${
              compact ? 'p-3' : 'p-5'
            }`}
            key={item}
          >
            <div className="h-4 w-48 rounded-full bg-zinc-200" />
            <div className="mt-4 h-3 w-64 max-w-full rounded-full bg-zinc-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <section aria-label="Your documents">
      {loadError && (
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          <span>{loadError}</span>
          <button
            className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            onClick={onRefresh}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      {deleteError && (
        <p
          className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {deleteError}
        </p>
      )}

      {documents.length === 0 ? (
        <div
          className={`rounded-[24px] border border-dashed border-zinc-300 bg-white text-center ${
            compact ? 'px-4 py-7' : 'px-6 py-12'
          }`}
        >
          <p className="text-sm font-medium text-zinc-800">No documents yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Upload a PDF or TXT file to start building your library.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {documents.map((document) => (
            <li
              className={`rounded-[24px] border border-zinc-200 bg-white transition hover:border-indigo-200 ${
                compact ? 'p-3' : 'p-5'
              }`}
              key={document.id}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="max-w-full truncate text-sm font-semibold text-zinc-950">
                      {document.original_filename}
                    </h3>
                    <VersionBadge isActive={document.is_active} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-zinc-500">
                    <span>Version {document.version}</span>
                    <span>
                      {document.page_count === null
                        ? document.status === 'PROCESSING'
                          ? 'Pages processing'
                          : 'Pages unavailable'
                        : `${document.page_count} ${
                            document.page_count === 1 ? 'page' : 'pages'
                          }`}
                    </span>
                    <span>{formatFileSize(document.file_size_bytes)}</span>
                    <StatusBadge status={document.status} />
                  </div>

                  {document.status === 'FAILED' && (
                    <p className="mt-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {document.error_message || 'Document processing failed.'}
                    </p>
                  )}
                </div>

                <button
                  className="h-9 shrink-0 rounded-full border border-zinc-300 px-4 text-xs font-medium text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={deletingId === document.id}
                  onClick={() => void handleDelete(document)}
                  type="button"
                >
                  {deletingId === document.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
