'use client';

import type { Citation } from '../../types/rag';

interface CitationDrawerProps {
  citation: Citation | null;
  onClear: () => void;
}

export default function CitationDrawer({
  citation,
  onClear,
}: CitationDrawerProps) {
  return (
    <section
      aria-label="Citation inspector"
      className="h-full bg-white px-5 py-5 sm:px-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Source inspector
          </p>
          <h2 className="mt-1 text-base font-semibold text-zinc-950">
            Citation details
          </h2>
        </div>
        {citation && (
          <button
            aria-label="Clear selected citation"
            className="grid size-8 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
            onClick={onClear}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      {!citation ? (
        <div className="mt-8 rounded-[22px] border border-dashed border-zinc-200 bg-zinc-50 px-4 py-7 text-center">
          <p className="text-sm font-medium text-zinc-800">
            No source selected
          </p>
          <p className="mt-2 text-xs leading-5 text-zinc-500">
            Select a citation from an answer to inspect its source details.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="rounded-[22px] border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-700">
              Source document
            </p>
            <p className="mt-2 break-words text-sm font-semibold leading-5 text-zinc-950">
              {citation.documentName}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-medium text-indigo-800">
                Version {citation.version}
              </span>
              <span className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-medium text-indigo-800">
                Page {citation.pageNumber}
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-500">Relevance score</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">
              {citation.score.toFixed(3)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-500">Excerpt</p>
            <blockquote className="mt-2 rounded-[20px] border border-zinc-200 bg-white px-4 py-3 text-sm leading-6 text-zinc-700">
              “{citation.excerpt}”
            </blockquote>
          </div>
        </div>
      )}
    </section>
  );
}
