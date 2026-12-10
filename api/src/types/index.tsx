import { Request } from 'express';

export interface AuthUserPayload {
  userId: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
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