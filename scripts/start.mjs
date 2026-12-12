// One-command local start: installs dependencies, creates the database and
// tables if needed, then runs the API and the UI together.
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apiDir = path.join(root, 'api');
const uiDir = path.join(root, 'ui');
const envFile = path.join(apiDir, '.env');

function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 3)) {
  fail(`Node 22.3 or newer is required (you have ${process.versions.node}).`);
}

// 1. Configuration. Real environment variables take priority over api/.env.
if (!existsSync(envFile) && !(process.env.DATABASE_URL && process.env.GEMINI_API_KEY)) {
  const template = readFileSync(path.join(apiDir, '.env.example'), 'utf8');
  const secret = randomBytes(32).toString('hex');
  writeFileSync(envFile, template.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`));
  fail('Created api/.env. Fill in DATABASE_URL and GEMINI_API_KEY, then run `npm start` again.');
}

const fileEnv = existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {};
const config = { ...fileEnv, ...process.env };

const missing = ['DATABASE_URL', 'JWT_SECRET', 'GEMINI_API_KEY'].filter((key) => !config[key]);
if (config.DATABASE_URL?.includes('YOUR_PASSWORD')) missing.push('DATABASE_URL (still has YOUR_PASSWORD)');
if (missing.length) fail(`Set ${missing.join(', ')} in api/.env, then run \`npm start\` again.`);

// 2. Dependencies
for (const dir of [apiDir, uiDir]) {
  if (existsSync(path.join(dir, 'node_modules', '.package-lock.json'))) continue;
  console.log(`Installing dependencies in ${path.basename(dir)}/ ...`);
  const { status } = spawnSync('npm ci', { cwd: dir, stdio: 'inherit', shell: true });
  if (status !== 0) fail(`npm ci failed in ${path.basename(dir)}/.`);
}

// 3. Database
const { Client } = createRequire(path.join(apiDir, 'package.json'))('pg');

async function connect(connectionString) {
  const client = new Client({ connectionString });
  await client.connect();
  return client;
}

async function prepareDatabase() {
  let db;
  try {
    db = await connect(config.DATABASE_URL);
  } catch (error) {
    if (error.code !== '3D000') throw error; // 3D000: database does not exist
    const url = new URL(config.DATABASE_URL);
    const name = decodeURIComponent(url.pathname.slice(1));
    url.pathname = '/postgres';
    const admin = await connect(url.toString());
    await admin.query(`CREATE DATABASE "${name.replaceAll('"', '""')}"`);
    await admin.end();
    console.log(`Created database "${name}".`);
    db = await connect(config.DATABASE_URL);
  }
  await db.query(readFileSync(path.join(apiDir, 'sql', 'init.sql'), 'utf8')); // safe to re-run
  await db.end();
}

await prepareDatabase().catch((error) => fail(`Database setup failed: ${error.message}`));

// 4. Run both servers
const apiPort = config.PORT || '4000';
const uiPort = config.UI_PORT || '3000';

const servers = [
  {
    name: 'API',
    cwd: apiDir,
    args: ['node_modules/tsx/dist/cli.mjs', 'src/server.ts'],
    env: { ...config, PORT: apiPort },
  },
  {
    name: 'UI',
    cwd: uiDir,
    args: ['node_modules/next/dist/bin/next', 'dev', '-p', uiPort],
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || `http://localhost:${apiPort}`,
    },
  },
];

let stopping = false;
const children = [];

function shutdown(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  }
  process.exit(code);
}

for (const { name, cwd, args, env } of servers) {
  const child = spawn(process.execPath, args, { cwd, env, stdio: 'inherit' });
  child.on('exit', (code) => {
    if (!stopping) console.error(`\n${name} stopped (exit code ${code}).`);
    shutdown(code ?? 0);
  });
  children.push(child);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

console.log(`\nUI: http://localhost:${uiPort}   API: http://localhost:${apiPort}   (Ctrl+C to stop)\n`);
