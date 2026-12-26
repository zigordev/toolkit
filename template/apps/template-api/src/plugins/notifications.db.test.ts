import { addToOutbox, deadLetterTopicOf } from '@zigordev/events';
import { createTopics } from '@zigordev/events/testing';
import { emailSent } from '@zigordev/notifications-events';
import { createLogger } from '@zigordev/otel';
import { captureLogs, useApp } from '@zigordev/test/app';
import { uniqueTopic, useKafka } from '@zigordev/test/kafka';
import { useTestDatabase } from '@zigordev/test/postgres';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../app.ts';
import { readConfig } from '../config.ts';
import { requestIdOf } from './emails.ts';
import type { NotificationTopics } from './notifications.ts';

const database = useTestDatabase();
const kafka = useKafka();
const logs = captureLogs();
const topics: NotificationTopics = {
  requests: uniqueTopic('notifications.requests.template-api'),
  outcomes: uniqueTopic('notifications.outcomes.template-api'),
  outcomesGroup: uniqueTopic('template-api.notification-outcomes'),
};
let pool: pg.Pool;

beforeAll(async () => {
  await createTopics({ clientId: 'template-api-test', ...kafka }, [
    topics.requests,
    topics.outcomes,
    deadLetterTopicOf(topics.requests),
    deadLetterTopicOf(topics.outcomes),
  ]);
  pool = new pg.Pool({ connectionString: database.url, max: 2 });
});

afterAll(async () => {
  await pool.end();
});

const server = useApp(() =>
  buildApp({
    config: readConfig({
      OTEL_SERVICE_NAME: 'template-api',
      DATABASE_URL: database.url,
      KAFKA_BROKERS: kafka.brokers.join(','),
      KAFKA_USERNAME: kafka.username,
      KAFKA_PASSWORD: kafka.password,
    }),
    logger: createLogger({ service: 'template-api', destination: logs }),
    notifications: { topics, relayInterval: 100 },
  })
);

describe('Kafka, with sign-in off', () => {
  it('is up on /health, with the topics that the API reads', async () => {
    await vi.waitFor(
      async () => {
        const response = await server.app.inject({ method: 'GET', url: '/health' });
        expect(response.json()).toMatchObject({
          status: 'ok',
          components: {
            db: { status: 'up' },
            flags: { status: 'up' },
            kafka: { status: 'up' },
            topics: { status: 'up' },
          },
        });
      },
      { timeout: 30_000, interval: 200 }
    );
  });

  it('carries an event from the outbox to the consumer, which logs the sent email', async () => {
    const requestId = requestIdOf('template-api', 'kafka-with-sign-in-off');

    await addToOutbox(drizzle({ client: pool, casing: 'snake_case' }), {
      topic: topics.outcomes,
      event: emailSent,
      data: { requestId, sentAt: new Date().toISOString(), attempts: 1 },
    });

    await vi.waitFor(() => expect(logs.find('email.sent')).toHaveLength(1), {
      timeout: 30_000,
      interval: 100,
    });
    expect(logs.find('email.sent')[0]).toMatchObject({ level: 'info', requestId, attempts: 1 });
  });
});
