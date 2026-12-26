import { appendFileSync, fsyncSync, openSync, writeSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

const [name, file, disk] = process.argv.slice(2);
const write = (entry) =>
  appendFileSync(file, `${JSON.stringify({ t: new Date().toISOString(), name, ...entry })}\n`);
write({ started: process.pid });

if (disk === undefined) {
  let last = performance.now();
  let wall = Date.now();
  setInterval(() => {
    const now = performance.now();
    const gap = Math.round(now - last) - 100;
    const wallGap = Date.now() - wall - 100;
    last = now;
    wall = Date.now();
    if (gap >= 500 || wallGap >= 500) {
      write({ gap, wallGap });
    }
  }, 100);
} else {
  const descriptor = openSync(disk, 'w');
  const page = Buffer.alloc(4096, 1);
  setInterval(() => {
    const started = performance.now();
    writeSync(descriptor, page, 0, page.length, 0);
    fsyncSync(descriptor);
    const ms = Math.round(performance.now() - started);
    if (ms >= 100) {
      write({ disk: ms });
    }
  }, 2000);
}
