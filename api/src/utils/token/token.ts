import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

export function signToken(userId: string, email: string): string {
  return jwt.sign({ userId, email }, env.jwtSecret, { expiresIn: '7d' });
}
