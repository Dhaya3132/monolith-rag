import path from 'path';

// db
import { pool, withTransaction } from '../db/pool';

// config
import { env } from '../config/env';

// repo
import { parseAndChunkPdf } from './chunker.repository';
import { embedTexts } from './embedding.repository';

// ingestDocument
export async function ingestDocument(documentId: string, userId: string): Promise<void> {

  const docRes = await pool.query(
    `SELECT id, user_id, storage_key, mime_type, is_active
     FROM documents
     WHERE id = $1 AND user_id = $2`,
    [documentId, userId]
  );

  const doc = docRes.rows[0];

  if (!doc) return;

  const fullPath = path.join(env.storageDir, doc.storage_key);

  try {

    const { pageCount, chunks } = await parseAndChunkPdf(fullPath);

    if (chunks.length === 0) {
      throw new Error('No extractable text found in PDF');
    }

    const embeddings = await embedTexts(
      chunks.map((c) => c.content),
      'RETRIEVAL_DOCUMENT'
    );

    await withTransaction(async (client) => {

      await client.query('DELETE FROM document_chunks WHERE document_id = $1', [
        documentId,
      ]);

      for (const [i, chunk] of chunks.entries()) {
        const vector = embeddings[i];

        await client.query(
          `INSERT INTO document_chunks (
             document_id, user_id, chunk_index, chunk_type,
             page_number, content, is_active, embedding
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8::double precision[])`,
          [
            documentId,
            userId,
            chunk.chunkIndex,
            chunk.chunkType,
            chunk.pageNumber,
            chunk.content,
            Boolean(doc.is_active),
            vector,
          ]
        );
      }

      await client.query(
        `UPDATE documents
         SET status = 'READY',
             page_count = $2,
             error_message = NULL,
             updated_at = NOW()
         WHERE id = $1`,
        [documentId, pageCount]
      );
      
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Ingestion failed';
    await pool.query(
      `UPDATE documents
       SET status = 'FAILED',
           error_message = $2,
           updated_at = NOW()
       WHERE id = $1`,
      [documentId, message]
    );
  }
}