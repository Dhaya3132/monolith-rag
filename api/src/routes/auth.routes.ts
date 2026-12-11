import { Router } from 'express';

// CONTROLLER IMPORTS
import { signup, login, getMe } from '../controllers/auth.controller';

// MIDDLEWARE IMPORTS
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// AUTH ROUTES
router.post('/signup', signup);
router.post('/login', login);
router.get('/me', requireAuth, getMe);

export default router;