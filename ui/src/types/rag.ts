import type { ReactNode } from 'react';

// Auth
export interface User {
  id: string;
  email: string;
  fullName: string | null;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AuthGuardProps {
  children: ReactNode;
}

export interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

// Documents
export interface DocumentItem {
  id: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number | string;
  version: number;
  is_active: boolean;
  status: 'PROCESSING' | 'READY' | 'FAILED';
  error_message: string | null;
  page_count: number | null;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentsResponse {
  documents: DocumentItem[];
}

export interface UploadResponse {
  document: DocumentItem;
}

export interface DocumentListProps {
  compact?: boolean;
  refreshKey: number;
  onRefresh: () => void;
  onDocumentsLoaded: (documents: DocumentItem[]) => void;
}

export interface DocumentPanelProps {
  compact?: boolean;
  onDocumentsLoaded?: (documents: DocumentItem[]) => void;
}

export interface UploadDropzoneProps {
  compact?: boolean;
  onUploadComplete: () => void;
}

// Chat
export interface Citation {
  documentId: string;
  documentName: string;
  version: number;
  pageNumber: number;
  chunkId: string;
  score: number;
  excerpt: string;
}

export interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  citations: Citation[];
  created_at: string;
}

export interface ChatResponse {
  sessionId: string;
  answer: string;
  citations: Citation[];
}

export interface SessionMessagesResponse {
  session: Pick<ChatSession, 'id' | 'title'>;
  messages: ChatMessage[];
}

export interface SessionsResponse {
  sessions: ChatSession[];
}

export interface ChatComposerProps {
  disabled?: boolean;
  sessionId: string | null;
  onBusyChange: (isBusy: boolean) => void;
  onResponse: (question: string, response: ChatResponse) => void;
}

export interface ChatMessageListProps {
  hasDocuments: boolean | null;
  isLoading: boolean;
  messages: ChatMessage[];
  error: string | null;
  onRetry?: () => void;
  onCitationSelect: (citation: Citation) => void;
}

export interface CitationDrawerProps {
  citation: Citation | null;
  onClear: () => void;
}

export interface SessionSidebarProps {
  activeSessionId: string | null;
  isBusy: boolean;
  refreshKey: number;
  onNewChat: () => void;
  onRefresh: () => void;
  onSelectSession: (sessionId: string) => void;
}

// API client
export type JsonPayload = Record<string, unknown> | readonly unknown[];

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  auth?: boolean;
  body?: BodyInit | JsonPayload | null;
}
