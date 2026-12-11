import type { DocumentItem } from '../../types/rag';

const statusStyles: Record<
  DocumentItem['status'],
  { label: string; className: string; dotClassName: string }
> = {
  PROCESSING: {
    label: 'Processing',
    className: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    dotClassName: 'animate-pulse bg-indigo-500',
  },
  READY: {
    label: 'Ready',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dotClassName: 'bg-emerald-500',
  },
  FAILED: {
    label: 'Failed',
    className: 'border-red-200 bg-red-50 text-red-700',
    dotClassName: 'bg-red-500',
  },
};

export function StatusBadge({ status }: { status: DocumentItem['status'] }) {
  const styles = statusStyles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${styles.className}`}
    >
      <span className={`size-1.5 rounded-full ${styles.dotClassName}`} />
      {styles.label}
    </span>
  );
}

export function VersionBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={
        isActive
          ? 'inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700'
          : 'inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600'
      }
    >
      {isActive ? 'Active' : 'Superseded'}
    </span>
  );
}
