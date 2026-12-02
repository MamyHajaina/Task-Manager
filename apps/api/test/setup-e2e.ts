import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const testDatabaseDirectory = mkdtempSync(join(tmpdir(), 'task-manager-api-e2e-'));
process.env.TASK_MANAGER_TEST_DB_DIR = testDatabaseDirectory;
process.env.DATABASE_URL = `file:${join(testDatabaseDirectory, 'test.db')}`;
process.env.NODE_ENV = 'test';
writeFileSync(join(testDatabaseDirectory, 'test.db'), '');

try {
  execFileSync(
    process.execPath,
    [resolve(process.cwd(), 'node_modules/prisma/build/index.js'), 'migrate', 'deploy'],
    { cwd: process.cwd(), env: process.env, stdio: 'inherit' },
  );
} catch (error) {
  rmSync(testDatabaseDirectory, { recursive: true, force: true });
  throw error;
}
