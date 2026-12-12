import { GoogleGenAI } from '@google/genai';

// config
import { env } from '../config/env';

export const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
