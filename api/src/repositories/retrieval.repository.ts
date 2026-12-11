import { pool } from '../db/pool';
import { embedTexts } from './embedding.repository';
import { Citation } from '../types';

export interface RetrievedChunk extends Citation {
  content: string;
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export async function retrieveRelevantChunks(
  userId: string,
  question: string,
  topK = 5
): Promise<RetrievedChunk[]> {
  const [queryVector] = await embedTexts([question], 'RETRIEVAL_QUERY');

  const sql = `
    SELECT
      dc.id AS chunk_id,
      dc.document_id,
      dc.page_number,
      dc.content,
      dc.embedding,
      d.original_filename,
      d.version,
      CASE
        WHEN trim($2) = '' THEN 0::real
        ELSE ts_rank_cd(dc.search_tsv, plainto_tsquery('english', $2))
      END AS fts_rank
    FROM document_chunks dc
    INNER JOIN documents d ON d.id = dc.document_id
    WHERE dc.user_id = $1
      AND dc.is_active = TRUE
      AND d.user_id = $1
      AND d.is_active = TRUE
      AND d.status = 'READY'
  `;

  const res = await pool.query(sql, [userId, question]);
  if (res.rows.length === 0) return [];

  const maxFts = Math.max(
    ...res.rows.map((r) => Number(r.fts_rank) || 0),
    0.0001
  );

  const scored = res.rows.map((row) => {
    const emb: number[] = Array.isArray(row.embedding)
      ? row.embedding.map(Number)
      : [];
    const vecScore = cosineSimilarity(queryVector, emb);
    const ftsScore = (Number(row.fts_rank) || 0) / maxFts;
    const hybridScore = 0.8 * vecScore + 0.2 * ftsScore;

    const cleanContent = String(row.content).replace(/\s+/g, ' ').trim();
    const excerpt =
      cleanContent.length > 220
        ? `${cleanContent.slice(0, 220)}...`
        : cleanContent;

    return {
      chunkId: row.chunk_id,
      documentId: row.document_id,
      documentName: row.original_filename,
      version: Number(row.version),
      pageNumber: Number(row.page_number),
      score: Number(hybridScore.toFixed(4)),
      excerpt,
      content: row.content,
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}