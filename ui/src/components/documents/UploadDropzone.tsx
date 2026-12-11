'use client';

import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { apiUpload } from '../../lib/api';
import type { DocumentItem } from '../../types/rag';

interface UploadDropzoneProps {
  compact?: boolean;
  onUploadComplete: () => void;
}

interface UploadResponse {
  document: DocumentItem;
}

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = new Set(['pdf', 'txt']);

export default function UploadDropzone({
  compact = false,
  onUploadComplete,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function selectFile(selectedFile?: File) {
    if (!selectedFile) {
      return;
    }

    setError(null);
    setSuccess(null);
    setProgress(0);

    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!extension || !ACCEPTED_EXTENSIONS.has(extension)) {
      setFile(null);
      setError('Choose a PDF or TXT file.');
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError('The file must be 25 MB or smaller.');
      return;
    }

    setFile(selectedFile);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  function handleDropzoneKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  async function handleUpload() {
    if (!file || isUploading) {
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiUpload<UploadResponse>(
        '/documents/upload',
        formData,
        setProgress,
      );

      setSuccess(
        `${response.document.original_filename} uploaded. Processing has started.`,
      );
      setFile(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      onUploadComplete();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'The document could not be uploaded. Please try again.',
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section
      className={`rounded-[24px] border border-zinc-200 bg-white ${
        compact ? 'p-3' : 'p-5 sm:p-7'
      }`}
    >
      <div className={compact ? 'mb-3' : 'mb-5'}>
        <p className="text-sm font-semibold text-zinc-950">Add a document</p>
        {!compact && (
          <p className="mt-1 text-sm text-zinc-500">
            Upload a PDF or plain text file, up to 25 MB.
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        aria-label="Choose a PDF or TXT file"
        accept=".pdf,.txt,application/pdf,text/plain"
        className="sr-only"
        onChange={(event) => selectFile(event.target.files?.[0])}
        tabIndex={-1}
        type="file"
      />

      <div
        aria-label="Choose or drop a PDF or TXT file"
        className={`flex cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed px-4 text-center transition ${
          compact ? 'min-h-28 py-4' : 'min-h-40 py-7'
        } ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-zinc-300 bg-zinc-50/70 hover:border-indigo-300 hover:bg-indigo-50/40'
        }`}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        onKeyDown={handleDropzoneKeyDown}
        role="button"
        tabIndex={0}
      >
        <span className="grid size-10 place-items-center rounded-full bg-indigo-100 text-xl font-medium text-indigo-700">
          ↑
        </span>
        <p className="mt-3 max-w-full truncate text-sm font-medium text-zinc-800">
          {file ? file.name : 'Drop a file here or browse'}
        </p>
        <p className="mt-1 text-xs text-zinc-500">PDF or TXT · 25 MB max</p>
      </div>

      {isUploading && (
        <div className="mt-4" aria-live="polite">
          <div className="mb-2 flex justify-between text-xs text-zinc-600">
            <span>Uploading</span>
            <span>{progress}%</span>
          </div>
          <div
            aria-label="Upload progress"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={progress}
            className="h-2 overflow-hidden rounded-full bg-indigo-100"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <p
          className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          role="status"
        >
          {success}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 truncate text-xs text-zinc-500">
          {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB selected` : ''}
        </p>
        <button
          className="auth-primary-button h-10 rounded-full bg-indigo-600 px-5 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!file || isUploading}
          onClick={handleUpload}
          type="button"
        >
          {isUploading ? 'Uploading...' : 'Upload document'}
        </button>
      </div>
    </section>
  );
}
