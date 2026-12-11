'use client';

import { useCallback, useEffect, useState } from 'react';
import DocumentList from './DocumentList';
import UploadDropzone from './UploadDropzone';
import type { DocumentItem } from '../../types/rag';

interface DocumentPanelProps {
  compact?: boolean;
  onDocumentsLoaded?: (documents: DocumentItem[]) => void;
}

export default function DocumentPanel({
  compact = false,
  onDocumentsLoaded,
}: DocumentPanelProps) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshDocuments = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const handleDocumentsLoaded = useCallback((nextDocuments: DocumentItem[]) => {
    setDocuments(nextDocuments);
    onDocumentsLoaded?.(nextDocuments);
  }, [onDocumentsLoaded]);

  useEffect(() => {
    if (!documents.some((document) => document.status === 'PROCESSING')) {
      return;
    }

    const intervalId = window.setInterval(refreshDocuments, 3000);
    return () => window.clearInterval(intervalId);
  }, [documents, refreshDocuments]);

  return (
    <section className={compact ? 'space-y-4' : 'mt-10 space-y-6'}>
      <header className="flex items-center justify-between gap-3">
        <div>
          {compact ? (
            <p className="text-xs text-zinc-500">
              Upload PDFs or text files
            </p>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                Document library
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
                Your documents
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-600">
                Upload files, follow processing status, and manage document
                versions.
              </p>
            </>
          )}
        </div>
        <button
          aria-label="Refresh documents"
          className="inline-flex size-9 shrink-0 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white text-sm font-medium text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/15"
          onClick={refreshDocuments}
          type="button"
          title="Refresh documents"
        >
          <svg
            aria-hidden="true"
            className="size-4"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M20 7v5h-5M4 17v-5h5m-4.1-2a7 7 0 0 1 11.6-3L20 12M4 12l3.5 5a7 7 0 0 0 11.6-3"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
        </button>
      </header>

      <UploadDropzone
        compact={compact}
        onUploadComplete={refreshDocuments}
      />

      <DocumentList
        compact={compact}
        onDocumentsLoaded={handleDocumentsLoaded}
        onRefresh={refreshDocuments}
        refreshKey={refreshKey}
      />
    </section>
  );
}
