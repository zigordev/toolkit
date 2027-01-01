import { randomBytes } from 'node:crypto';
import { createApi, serve, stopOnSignals } from '@zigordev/api';
import { createLogger } from '@zigordev/otel';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { authenticateWith, serveAuth, userOf } from '../src/fastify.ts';
import { createAuth } from '../src/index.ts';

const service = 'auth-service';
const logger = createLogger({ service });
const auth = createAuth({
  appName: 'toolkit',
  config: {
    AUTH_SECRET: randomBytes(32).toString('base64url'),
    AUTH_URL: String(process.env.AUTH_URL),
  },
  methods: ['email'],
  db: drizzle(new pg.Pool({ connectionString: process.env.DATABASE_URL })),
  logger,
  sendEmail: async () => undefined,
});
const app = await createApi({
  service,
  logger,
  docs: { title: 'Auth service', description: 'Sign-in as a process', version: '0.0.0' },
  authenticate: authenticateWith(auth),
});
await serveAuth(app, auth);
app.get('/api/v1/me', async (request) => ({ id: userOf(request).id }));
stopOnSignals(await serve(app, { port: 0, host: '127.0.0.1', logger }));
