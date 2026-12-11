import app from './app';

// Configuration
import { env } from './config/env';

// DB
import { pool } from './db/pool';

async function start(): Promise<void> {

  await pool.query('SELECT 1');
  
  // SERVER LISTENING
  const server = app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
  });

  // SHUTDOWN
  process.on('SIGINT', async () => {
    server.close();
    await pool.end();
    process.exit(0);
  });
}

// START THE SERVER
start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});