import crypto from 'node:crypto';
import channels from 'node:diagnostics_channel';
import dns from 'node:dns';
import { appendFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';

const file = process.env.PROBE_LOG;

if (file && process.argv.some((argument) => argument.endsWith('src/main.ts'))) {
  const write = (entry) =>
    appendFileSync(file, `${JSON.stringify({ t: new Date().toISOString(), ...entry })}\n`);
  const scrypt = crypto.scrypt;
  crypto.scrypt = function timedScrypt(...values) {
    const done = values.pop();
    const started = performance.now();
    return scrypt.call(this, ...values, (...results) => {
      write({ k: 'scrypt', ms: Math.round(performance.now() - started) });
      done(...results);
    });
  };
  syncBuiltinESMExports();
  const delay = monitorEventLoopDelay({ resolution: 10 });
  delay.enable();
  let cpu = process.cpuUsage();
  setInterval(() => {
    const started = performance.now();
    crypto.pbkdf2('x', 'y', 1, 8, 'sha256', () => {
      const pool = Math.round(performance.now() - started);
      const looked = performance.now();
      dns.lookup('localhost', { all: true }, () => {
        const used = process.cpuUsage(cpu);
        cpu = process.cpuUsage();
        write({
          k: 'tick',
          loop: Math.round(delay.max / 1e6),
          pool,
          dns: Math.round(performance.now() - looked),
          cpu: Math.round((used.user + used.system) / 1000),
        });
        delay.reset();
      });
    });
  }, 1000).unref();
  const starts = new WeakMap();
  channels.subscribe('http.server.request.start', ({ request }) => {
    starts.set(request, performance.now());
  });
  channels.subscribe('http.server.response.finish', ({ request, response }) => {
    const started = starts.get(request);
    write({
      k: 'request',
      method: request.method,
      url: (request.url ?? '').split('?')[0],
      status: response.statusCode,
      ms: started === undefined ? null : Math.round(performance.now() - started),
    });
  });
}
