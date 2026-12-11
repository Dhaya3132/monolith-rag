import * as documentRepository from '../repositories/document.repository';
import { saveUploadedFile } from './storage.service';

export interface CreateDocumentInput {
  userId: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  buffer: Buffer;
}

export async function createVersionedDocument(input: CreateDocumentInput) {
  
  const { storageKey } = await saveUploadedFile(
    input.userId,
    input.originalFilename,
    input.buffer
  );

  return documentRepository.createVersionedDocument({
    userId: input.userId,
    originalFilename: input.originalFilename,
    storageKey,
    mimeType: input.mimeType,
    fileSizeBytes: input.fileSizeBytes,
  });
}

export const listUserDocuments = documentRepository.listUserDocuments;
export const deleteUserDocument = documentRepository.deleteUserDocument;
