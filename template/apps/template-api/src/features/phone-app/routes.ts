import type { Client } from '@openfeature/server-sdk';
import { metrics } from '@opentelemetry/api';
import { type ApiPlugin, problemResponses } from '@zigordev/api';
import { createCounterAtZero } from '@zigordev/otel';
import { devicePlatforms } from '../../db/schema.ts';
import { phoneAppQuery, phoneAppSchema } from './schemas.ts';
import { isSupported } from './versions.ts';

export interface PhoneAppOptions {
  readonly service: string;
  readonly flags: Client;
}

const outcomes = ['supported', 'too_old'] as const;

export const phoneApp: ApiPlugin<PhoneAppOptions> = async (app, options) => {
  const checks = createCounterAtZero(
    metrics.getMeter(options.service),
    'template.phone_app.checks',
    { description: 'Phone apps that asked what their version may show' },
    devicePlatforms.flatMap((platform) => outcomes.map((outcome) => ({ platform, outcome })))
  );

  app.get(
    '/phone-app',
    {
      config: { public: true },
      schema: {
        summary: 'Say what a version of the phone app may show',
        description:
          'The phone app asks this when it starts and whenever a person comes back to it. The answer says whether its version still works, and which of its unfinished parts it shows.',
        tags: ['phone app'],
        operationId: 'getPhoneApp',
        querystring: phoneAppQuery,
        response: { 200: phoneAppSchema, ...problemResponses(400) },
      },
    },
    async (request) => {
      const { platform, version } = request.query;
      const supported = isSupported(platform, version);
      checks.add(1, { platform, outcome: supported ? 'supported' : 'too_old' });
      const shows = (flag: string) =>
        options.flags.getBooleanValue(flag, false, { platform, version });
      return { supported, features: { pushMessages: await shows('push-messages') } };
    }
  );
};
