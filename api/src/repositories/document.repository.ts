import fs from 'fs';
import path from 'path';

// config
import { env } from '../config/env';

// dB
import { withTransaction, pool } from '../db/pool';

// types
import { CreateDocumentRecordInput } from '../types';

// versonCreateVersionedDocument
export async function createVersionedDocument(input: CreateDocumentRecordInput) {

  return withTransaction(async (client) => {

    // Determine the next version number for the document
    const versionRes = await client.query<{ max_version: number | null }>(
      `SELECT COALESCE(MAX(version), 0) AS max_version
       FROM documents
       WHERE user_id = $1 AND original_filename = $2`,
      [input.userId, input.originalFilename]
    );

    // If no previous versions exist, start with version 1
    const nextVersion = (versionRes.rows[0]?.max_version ?? 0) + 1;

    // Mark any existing active versions of the document as inactive
    await client.query(
      `UPDATE documents
       SET is_active = FALSE, updated_at = NOW()
       WHERE user_id = $1 AND original_filename = $2 AND is_active = TRUE`,
      [input.userId, input.originalFilename]
    );

    // Mark any existing active chunks of the document as inactive
    await client.query(
      `UPDATE document_chunks
       SET is_active = FALSE
       WHERE user_id = $1
         AND document_id IN (
           SELECT id FROM documents
           WHERE user_id = $1 AND original_filename = $2
         )`,
      [input.userId, input.originalFilename]
    );

    // Insert the new document record with the next version number
    const insertRes = await client.query(
      `INSERT INTO documents (
         user_id, original_filename, storage_key, mime_type,
         file_size_bytes, version, is_active, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, TRUE, 'PROCESSING')
       RETURNING *`,
      [input.userId, input.originalFilename, input.storageKey, input.mimeType, input.fileSizeBytes, nextVersion]
    );


    return insertRes.rows[0];
  });
}

// listUserDocuments
export async function listUserDocuments(userId: string) {

  const res = await pool.query(
    `SELECT id, original_filename, mime_type, file_size_bytes,
            version, is_active, status, error_message,
            page_count, summary, created_at, updated_at
     FROM documents
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return res.rows;
}

// deleteUserDocument
export async function deleteUserDocument(userId: string, documentId: string): Promise<boolean> {

  const docRes = await pool.query(
    'SELECT id, storage_key FROM documents WHERE id = $1 AND user_id = $2',
    [documentId, userId]
  );

  const doc = docRes.rows[0];

  if (!doc) return false;

  await pool.query('DELETE FROM documents WHERE id = $1 AND user_id = $2', [
    documentId,
    userId,
  ]);

  const fullPath = path.join(env.storageDir, doc.storage_key);
  try {
    await fs.promises.unlink(fullPath);
  } catch {
    throw new Error(`Failed to delete file at ${fullPath}`);
  }

  return true;
}
