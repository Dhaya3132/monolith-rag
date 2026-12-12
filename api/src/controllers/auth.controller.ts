import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';

import {
  createUser,
  findUserByEmail,
  findUserById,
  findUserIdByEmail,
} from '../services/auth.service';

// TYPES IMPORTS
import { AuthenticatedRequest } from '../types';

// SCHEMA IMPORTS
import { loginSchema } from '../schemas/auth/login.schema';
import { signupSchema } from '../schemas/auth/signup.schema';

// UTILS IMPORTS
import { signToken } from '../utils/token/token';


// signUp
export async function signup(req: Request, res: Response): Promise<void> {

  // INPUT VALIDATION
  const parsed = signupSchema.safeParse(req.body);

  
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    return;
  }

  // VARIABLES
  const normalizedEmail = parsed.data.email.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {

    const existing = await findUserIdByEmail(normalizedEmail);
    
    if (existing) {
      res.status(409).json({ error: 'Email is already registered' });
      return;
    }

    const user = await createUser(
      normalizedEmail,
      passwordHash,
      parsed.data.fullName ?? null
    );

    const token = signToken(user.id, user.email);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        createdAt: user.created_at,
      },
    });
    
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
}

// login
export async function login(req: Request, res: Response): Promise<void> {

  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase().trim();

  try {
    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const passwordValid = await bcrypt.compare(parsed.data.password, user.password_hash);
    if (!passwordValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signToken(user.id, user.email);

    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to log in' });
  }
}

// getMe
export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const user = await findUserById(req.user.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
}
