import { GoogleGenAI } from '@google/genai';
import { pool, withTransaction } from '../db/pool';
import { env } from '../config/env';
import { retrieveRelevantChunks } from './retrieval.repository';
import { Citation } from '../types';

const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

export interface AskChatInput {
  userId: string;
  question: string;
  sessionId?: string;
}

export async function askDocumentChat(input: AskChatInput) {
  const chunks = await retrieveRelevantChunks(input.userId, input.question, 5);

  const sessionId = await withTransaction(async (client) => {
    let activeSessionId = input.sessionId;

    if (activeSessionId) {
      const check = await client.query(
        'SELECT id FROM chat_sessions WHERE id = $1 AND user_id = $2',
        [activeSessionId, input.userId]
      );
      if (check.rows.length === 0) {
        throw new Error('SESSION_NOT_FOUND');
      }
    } else {
      const title =
        input.question.trim().slice(0, 60) || 'New Document Chat';
      const created = await client.query(
        `INSERT INTO chat_sessions (user_id, title)
         VALUES ($1, $2)
         RETURNING id`,
        [input.userId, title]
      );
      activeSessionId = created.rows[0].id;
    }

    await client.query(
      `INSERT INTO chat_messages (session_id, user_id, role, content, citations)
       VALUES ($1, $2, 'USER', $3, '[]'::jsonb)`,
      [activeSessionId, input.userId, input.question]
    );

    return activeSessionId;
  });

  if (chunks.length === 0) {
    const noDocReply =
      'I could not find any active indexed document chunks matching your question.';

    await pool.query(
      `INSERT INTO chat_messages (session_id, user_id, role, content, citations)
       VALUES ($1, $2, 'ASSISTANT', $3, '[]'::jsonb)`,
      [sessionId, input.userId, noDocReply]
    );

    return {
      sessionId,
      answer: noDocReply,
      citations: [] as Citation[],
    };
  }

  const contextBlock = chunks
    .map(
      (c, idx) =>
        `[Source ${idx + 1}] File: ${c.documentName} (v${c.version}), Page: ${c.pageNumber}, ChunkID: ${c.chunkId}\n${c.content}`
    )
    .join('\n\n---\n\n');

  const prompt = `You are a strict document assistant. Answer the user's question ONLY using the provided Sources below.
Rules:
1. Do not use outside knowledge or guess missing details.
2. If the answer is not present in the Sources, clearly state that the uploaded documents do not contain that information.
3. Mention the source filename and page number inline when referencing facts (e.g., [report.pdf, p. 2]).

Sources:
${contextBlock}

Question:
${input.question}`;

  const response = await ai.models.generateContent({
    model: env.geminiChatModel,
    contents: prompt,
  });

  const answer =
    response.text?.trim() ||
    'Unable to generate an answer from the retrieved context.';

  const citations: Citation[] = chunks.map(({ content: _content, ...rest }) => rest);

  await pool.query(
    `INSERT INTO chat_messages (session_id, user_id, role, content, citations)
     VALUES ($1, $2, 'ASSISTANT', $3, $4::jsonb)`,
    [sessionId, input.userId, answer, JSON.stringify(citations)]
  );

  await pool.query(
    'UPDATE chat_sessions SET updated_at = NOW() WHERE id = $1 AND user_id = $2',
    [sessionId, input.userId]
  );

  return {
    sessionId,
    answer,
    citations,
  };
}

export async function listChatSessions(userId: string) {
  const res = await pool.query(
    `SELECT id, title, created_at, updated_at
     FROM chat_sessions
     WHERE user_id = $1
     ORDER BY updated_at DESC`,
    [userId]
  );
  return res.rows;
}

export async function getSessionMessages(userId: string, sessionId: string) {
  const sessionCheck = await pool.query(
    'SELECT id, title FROM chat_sessions WHERE id = $1 AND user_id = $2',
    [sessionId, userId]
  );
  if (sessionCheck.rows.length === 0) {
    return null;
  }

  const msgs = await pool.query(
    `SELECT id, role, content, citations, created_at
     FROM chat_messages
     WHERE session_id = $1 AND user_id = $2
     ORDER BY created_at ASC`,
    [sessionId, userId]
  );

  return {
    session: sessionCheck.rows[0],
    messages: msgs.rows,
  };
}