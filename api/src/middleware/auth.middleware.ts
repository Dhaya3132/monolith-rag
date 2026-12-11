import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// CONFIG IMPORTS
import { env } from '../config/env';

// TYPES IMPORTS
import { AuthenticatedRequest, AuthUserPayload } from '../types';

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {

  // VARIABLES
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }

  // TOKEN EXTRACTION
  const token = authHeader.slice(7).trim();

  // TOKEN VALIDATION
  if (!token) {
    res.status(401).json({ error: 'Token is missing' });
    return;
  }

  try {

    // TOKEN VERIFICATION
    const decoded = jwt.verify(token, env.jwtSecret) as AuthUserPayload;
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}