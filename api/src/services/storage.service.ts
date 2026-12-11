import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

export async function ensureStorageDir(): Promise<void> {
  await fs.promises.mkdir(env.storageDir, { recursive: true });
}

export async function saveUploadedFile(
  userId: string,
  originalName: string,
  buffer: Buffer
): Promise<{ storageKey: string; fullPath: string }> {
  await ensureStorageDir();
  const safeBase = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageKey = `${userId}/${Date.now()}-${safeBase}`;
  const fullPath = path.join(env.storageDir, storageKey);

  await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.promises.writeFile(fullPath, buffer);

  return { storageKey, fullPath };
}