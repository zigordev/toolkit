import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createLogger } from '@zigordev/otel';
import { afterEach, describe, expect, it } from 'vitest';
import { type App, buildApp } from '../../app.ts';
import { readConfig } from '../../config.ts';
import { oldestVersions } from './versions.ts';

const opened: App[] = [];
const folders: string[] = [];

async function start(flagsFile?: string): Promise<App> {
  const app = await buildApp({
    config: readConfig({
      OTEL_SERVICE_NAME: 'template-api',
      DATABASE_URL: 'postgresql://nobody@127.0.0.1:1/nothing',
      ...(flagsFile === undefined ? {} : { FLAGS_FILE: flagsFile }),
    }),
    logger: createLogger({ service: 'template-api', destination: { write: () => undefined } }),
  });
  opened.push(app);
  return app;
}

function pushMessagesWhen(condition: unknown): string {
  const folder = mkdtempSync(join(tmpdir(), 'template-api-flags-'));
  folders.push(folder);
  const file = join(folder, 'flags.json');
  const flag = {
    state: 'ENABLED',
    variants: { on: true, off: false },
    defaultVariant: 'off',
    targeting: { if: [condition, 'on', 'off'] },
  };
  writeFileSync(file, JSON.stringify({ flags: { 'push-messages': flag } }));
  return file;
}

async function ask(app: App, query: Readonly<Record<string, string>>) {
  const response = await app.inject({ method: 'GET', url: '/api/v1/phone-app', query });
  return { status: response.statusCode, body: response.json() };
}

afterEach(async () => {
  await Promise.all(opened.splice(0).map((app) => app.close()));
  for (const folder of folders.splice(0)) {
    rmSync(folder, { recursive: true });
  }
});

describe('GET /api/v1/phone-app', () => {
  it('answers without a sign-in that the version works, and shows push messages on Android alone', async () => {
    const app = await start();

    expect(await ask(app, { platform: 'android', version: oldestVersions.android })).toEqual({
      status: 200,
      body: { supported: true, features: { pushMessages: true } },
    });
    expect(await ask(app, { platform: 'ios', version: oldestVersions.ios })).toEqual({
      status: 200,
      body: { supported: true, features: { pushMessages: false } },
    });
  });

  it('says that a version older than the oldest one no longer works', async () => {
    const app = await start();

    expect((await ask(app, { platform: 'ios', version: '0.0.1' })).body.supported).toBe(false);
    expect((await ask(app, { platform: 'android', version: '0.0.1' })).body.supported).toBe(false);
  });

  it('lets a flag begin at a version, so that an older one keeps hiding what it has half built', async () => {
    const app = await start(pushMessagesWhen({ sem_ver: [{ var: 'version' }, '>=', '1.10.0'] }));
    const shownOn = async (version: string) =>
      (await ask(app, { platform: 'ios', version })).body.features.pushMessages;

    expect(await shownOn('1.9.9')).toBe(false);
    expect(await shownOn('1.10.0')).toBe(true);
    expect(await shownOn('2.0.0')).toBe(true);
  });

  it.each([
    ['no version', { platform: 'ios' }],
    ['no platform', { version: '1.0.0' }],
    ['another platform', { platform: 'web', version: '1.0.0' }],
    ['a version of two numbers', { platform: 'ios', version: '1.0' }],
    ['a version with a word', { platform: 'ios', version: '1.0.0-beta' }],
    ['a number that is too long', { platform: 'ios', version: '1.0.123456' }],
    ['something more', { platform: 'ios', version: '1.0.0', person: 'ada' }],
  ])('refuses a question with %s', async (_, query) => {
    const { status, body } = await ask(await start(), query);

    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 'request.invalid' });
  });
});
