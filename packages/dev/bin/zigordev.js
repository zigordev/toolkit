#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { engines } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const needed = Number.parseInt(engines.node.replace(/\D+/, ''), 10);

if (Number.parseInt(process.versions.node, 10) < needed) {
  process.stderr.write(
    `zigordev needs Node.js ${needed} or newer, and this is ${process.versions.node}. Inside a repo, "mise x --" before the command brings the right one\n`
  );
  process.exit(1);
}

const source = new URL('../src/cli.ts', import.meta.url);
const entry = existsSync(fileURLToPath(source))
  ? source
  : new URL('../dist/cli.js', import.meta.url);
const { main } = await import(entry.href);
const pause = new Int32Array(new SharedArrayBuffer(4));

process.exitCode = await main(process.argv.slice(2), {
  cwd: process.cwd(),
  env: process.env,
  shared: fileURLToPath(new URL('../shared/', import.meta.url)),
  run: (command, args, cwd) => {
    const result = spawnSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return {
      status: result.status ?? 1,
      stdout: result.stdout ?? '',
      stderr: result.stderr ?? result.error?.message ?? '',
    };
  },
  interact: (command, args, cwd) => spawnSync(command, args, { cwd, stdio: 'inherit' }).status ?? 1,
  atTerminal: process.stdin.isTTY === true && process.stdout.isTTY === true,
  write: (text) => {
    process.stdout.write(text);
  },
  sleep: (milliseconds) => {
    Atomics.wait(pause, 0, 0, milliseconds);
  },
  now: () => Date.now(),
  agentScript: fileURLToPath(
    new URL(entry.href.endsWith('.ts') ? './contract/agent.ts' : './contract/agent.js', entry)
  ),
  node: process.versions.node,
});
