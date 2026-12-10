import app from './app';
import { env } from './config/env';
import { pool } from './db/pool';

async function start(): Promise<void> {

  await pool.query('SELECT 1');
  
  const server = app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
  });

  process.on('SIGINT', async () => {
    server.close();
    await pool.end();
    process.exit(0);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});