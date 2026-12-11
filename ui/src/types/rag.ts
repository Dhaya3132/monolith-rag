export interface User {
  id: string;
  email: string;
  fullName: string | null;
  createdAt: string;
}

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
