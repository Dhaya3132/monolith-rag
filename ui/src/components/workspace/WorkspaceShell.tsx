'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuthUser } from '../auth/AuthGuard';
import { clearToken } from '../../lib/auth';

const navigationItems = [
  {
    href: '/documents',
    label: 'Upload',
    description: 'Manage your files',
    icon: (
      <path
        d="M12 16V4m0 0L7 9m5-5 5 5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    ),
  },
  {
    href: '/chat',
    label: 'Chat',
    description: 'Ask your documents',
    icon: (
      <path
        d="M7 9h10M7 13h6m-8 7 3.2-3H18a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v11a3 3 0 0 0 2 3Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    ),
  },
];

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthUser();
  const displayName = user?.fullName?.trim() || user?.email || 'Account';
  const initials = displayName.slice(0, 1).toUpperCase();

  function handleLogout() {
    clearToken();
    router.replace('/login');
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white lg:h-dvh lg:overflow-hidden">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          
          <div className="min-w-0">
            <p className="hidden text-[10px] font-medium tracking-[0.16em] text-zinc-500 sm:block">
              DOCUMENT INTELLIGENCE
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden min-w-0 text-right sm:block">
            <p className="max-w-48 truncate text-xs font-medium text-zinc-800">
              {displayName}
            </p>
            {user?.fullName && (
              <p className="max-w-48 truncate text-[11px] text-zinc-500">
                {user.email}
              </p>
            )}
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-800 sm:hidden">
            {initials}
          </span>
          <button
            className="rounded-full border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/15"
            onClick={handleLogout}
            type="button"
          >
            Log out
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="shrink-0 border-b border-zinc-200 bg-zinc-50/80 p-2 sm:p-3 lg:w-60 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <nav
            aria-label="Workspace navigation"
            className="flex gap-2 lg:flex-col lg:gap-1"
          >
            {navigationItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-w-0 flex-1 items-center gap-3 rounded-full px-3 py-2.5 transition lg:flex-none ${
                    isActive
                      ? 'bg-indigo-100 text-indigo-900'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                  }`}
                  href={item.href}
                  key={item.href}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-zinc-500 ring-1 ring-zinc-200'
                    }`}
                  >
                    <svg
                      aria-hidden="true"
                      className="size-4"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      {item.icon}
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {item.label}
                    </span>
                    <span className="hidden truncate text-[11px] text-zinc-500 lg:block">
                      {item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
