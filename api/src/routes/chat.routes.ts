import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { postChat, getSessions, getMessages } from '../controllers/chat.controller';

const router = Router();

router.use(requireAuth);

router.post('/', postChat);
router.get('/sessions', getSessions);
router.get('/sessions/:sessionId/messages', getMessages);

export default router;