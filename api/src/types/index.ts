import { Request } from 'express';

// Auth
export interface AuthUserPayload {
  userId: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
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

export interface AskChatInput {
  userId: string;
  question: string;
  sessionId?: string;
}

export interface RetrievedChunk extends Citation {
  content: string;
}

// Documents
export interface CreateDocumentRecordInput {
  userId: string;
  originalFilename: string;
  storageKey: string;
  mimeType: string;
  fileSizeBytes: number;
}

export interface CreateDocumentInput {
  userId: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  buffer: Buffer;
}

export interface ParsedChunk {
  chunkIndex: number;
  chunkType: 'TEXT' | 'TABLE' | 'HEADING';
  pageNumber: number;
  content: string;
}
