import * as z from 'zod';
import { devicePlatforms } from '../../db/schema.ts';

export const phoneAppQuery = z.strictObject({
  platform: z.enum(devicePlatforms),
  version: z
    .string()
    .regex(/^\d{1,5}(?:\.\d{1,5}){2}$/, { error: 'is no version such as 1.4.0' })
    .describe('The version of the app, from its app.json'),
});

export const phoneAppSchema = z.object({
  supported: z
    .boolean()
    .describe(
      'Whether this version still works. When it does not, the app shows only that it has to be updated'
    ),
  features: z
    .object({
      pushMessages: z.boolean().describe('Notifications, and the test of them'),
    })
    .describe(
      'The parts of the app that were not ready everywhere, and whether this version shows them'
    ),
});
