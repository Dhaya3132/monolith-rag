import type { ReactNode } from 'react';
import AuthGuard from '../../components/auth/AuthGuard';
import WorkspaceShell from '../../components/workspace/WorkspaceShell';

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard>
      <WorkspaceShell>{children}</WorkspaceShell>
    </AuthGuard>
  );
}
