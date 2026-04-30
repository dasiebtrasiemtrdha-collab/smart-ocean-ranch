import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync } from 'node:fs';
import path from 'node:path';

const prismaCli = path.resolve('node_modules/prisma/build/index.js');

function resolveSqlitePath(databaseUrl) {
  if (!databaseUrl?.startsWith('file:')) return null;
  const raw = databaseUrl.slice('file:'.length);
  if (!raw) return null;
  return path.isAbsolute(raw) ? raw : path.resolve('prisma', raw);
}

const sqlitePath = resolveSqlitePath(process.env.DATABASE_URL);
if (sqlitePath) {
  mkdirSync(path.dirname(sqlitePath), { recursive: true });
  if (!existsSync(sqlitePath)) {
    closeSync(openSync(sqlitePath, 'a'));
    console.log(`Created SQLite database file at ${sqlitePath}`);
  }
}

execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], { stdio: 'inherit' });
execFileSync(process.execPath, ['dist/prisma/ensureSeed.js'], { stdio: 'inherit' });

await import('../dist/src/index.js');
