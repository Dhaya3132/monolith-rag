import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';

// ROUTE IMPORTS
import authRoutes from './routes/auth.routes';
import documentRoutes from './routes/document.routes';
import chatRoutes from './routes/chat.routes';

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// HEALTH CHECK
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// ROUTES
app.use('/auth', authRoutes);
app.use('/documents', documentRoutes);
app.use('/chat', chatRoutes)

// ERROR HANDLING
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;