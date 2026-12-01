
#!/usr/bin/env node

import dotenv from 'dotenv';
import { spawn } from 'node:child_process';
import {
  existsSync,
  readFileSync
} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { mkdtemp, rm } from 'node:fs/promises';

const args = process.argv.slice(2);
const startDir = process.cwd();

function findPrismaProject(directory) {
  let current = directory;

  while (true) {
    const packagePath = path.join(
      current,
      'node_modules',
      'prisma',
      'package.json'
    );

    if (existsSync(packagePath)) {
      const pkg = JSON.parse(readFileSync(packagePath, 'utf8'));

      return {
        root: current,
        packagePath,
        packageDir: path.dirname(packagePath),
        version: pkg.version,
        bin: typeof pkg.bin === 'string'
          ? pkg.bin
          : pkg.bin?.prisma
      };
    }

    const parent = path.dirname(current);

    if (parent === current) return null;

    current = parent;
  }
}

function run(command, commandArgs, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, {
      stdio: 'inherit',
      ...options
    });

    child.on('error', reject);

    child.on('exit', (code, signal) => {
      resolve(signal ? 1 : (code ?? 1));
    });
  });
}

async function main() {
  const prisma = findPrismaProject(startDir);

  if (!prisma) {
    console.error('Could not find Prisma installed in this project.');
    console.error('Install it first: npm install -D prisma');
    process.exitCode = 1;
    return;
  }

  // Load the project's .env without overwriting existing variables.
  dotenv.config({
    path: path.join(prisma.root, '.env')
  });

  const majorVersion = Number(
    prisma.version.split('.')[0]
  );

  console.log(`Detected Prisma ${prisma.version}`);

  if (majorVersion === 7) {
    console.log('Starting Prisma 7 Studio...');

    const cliPath = path.resolve(
      prisma.packageDir,
      prisma.bin
    );

    process.exitCode = await run(
      process.execPath,
      [cliPath, 'studio', ...args],
      { cwd: prisma.root }
    );

    return;
  }

  if (majorVersion === 8) {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      console.error('DATABASE_URL was not found in your .env file.');
      process.exitCode = 1;
      return;
    }

    console.log('Starting Prisma 7 Studio for your Prisma 8 project...');

    // Prisma 7 Studio must run outside the Prisma 8 project.
    const tempDir = await mkdtemp(
      path.join(os.tmpdir(), 'studio-bridge-')
    );

    try {
      const isWindows = process.platform === 'win32';

      process.exitCode = await run(
        isWindows ? 'npx.cmd' : 'npx',
        [
          '--yes',
          'prisma@prev',
          'studio',
          '--url',
          databaseUrl,
          ...args
        ],
        {
          cwd: tempDir,
          shell: isWindows
        }
      );
    } finally {
      await rm(tempDir, {
        recursive: true,
        force: true
      });
    }

    return;
  }

  console.error(`Prisma ${prisma.version} is not supported yet.`);
  console.error('This launcher currently supports Prisma 7 and 8.');
  process.exitCode = 1;
}

main().catch((error) => {
  console.error('Failed to launch Prisma Studio:', error.message);
  process.exitCode = 1;
});
