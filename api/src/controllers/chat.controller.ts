import { Response } from 'express';

import { z } from 'zod';

// TYPES IMPORTS
import { AuthenticatedRequest } from '../types';

// SERVICE IMPORTS
import {
  askDocumentChat,
  listChatSessions,
  getSessionMessages,
} from '../services/chat.service';

const chatSchema = z.object({
  question: z.string().trim().min(1).max(4000),
  sessionId: z.string().uuid().optional(),
});

// postChat
export async function postChat(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    return;
  }

  try {
    const result = await askDocumentChat({
      userId: req.user.userId,
      question: parsed.data.question,
      ...(parsed.data.sessionId !== undefined
        ? { sessionId: parsed.data.sessionId }
        : {}),
    });
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error && error.message === 'SESSION_NOT_FOUND') {
      res.status(404).json({ error: 'Chat session not found' });
      return;
    }
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat question' });
  }
}

// getSessions
export async function getSessions(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const sessions = await listChatSessions(req.user.userId);
  res.status(200).json({ sessions });
}

// getMessages
export async function getMessages(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const sessionId = req.params.sessionId;
  if (typeof sessionId !== 'string' || !sessionId) {
    res.status(400).json({ error: 'Chat session id is required' });
    return;
  }

  const data = await getSessionMessages(req.user.userId, sessionId);
  if (!data) {
    res.status(404).json({ error: 'Chat session not found' });
    return;
  }

  res.status(200).json(data);
}