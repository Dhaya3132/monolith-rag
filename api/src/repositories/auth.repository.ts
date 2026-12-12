import { pool } from '../db/pool';

// findUserIdByEmail
export async function findUserIdByEmail(email: string) {
  const result = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  return result.rows[0] ?? null;
}

// createUser
export async function createUser(email: string, passwordHash: string, fullName: string | null) {

  const result = await pool.query(
    `INSERT INTO users (email, password_hash, full_name)
     VALUES ($1, $2, $3)
     RETURNING id, email, full_name, created_at`,
    [email, passwordHash, fullName]
  );

  return result.rows[0];
}

// findUserByEmail
export async function findUserByEmail(email: string) {
  const result = await pool.query(
    'SELECT id, email, password_hash, full_name, created_at FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0] ?? null;
}

// findUserById
export async function findUserById(userId: string) {
  const result = await pool.query(
    'SELECT id, email, full_name, created_at FROM users WHERE id = $1',
    [userId]
  );
  return result.rows[0] ?? null;
}
