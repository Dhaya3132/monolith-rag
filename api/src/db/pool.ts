import { Pool, type PoolClient } from 'pg';
import { env } from '../config/env';

export const pool = new Pool({
  connectionString: env.databaseUrl,
});

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;

  } catch (error) {

    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        'Transaction failed and rollback also failed',
      );
    }

    throw error;
    
  } finally {
    client.release();
  }
}