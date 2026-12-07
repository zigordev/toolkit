import * as z from 'zod';
import { devicePlatforms } from '../../db/schema.ts';

export const deviceSchema = z.object({
  id: z.uuid(),
  platform: z.enum(devicePlatforms),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Device = z.output<typeof deviceSchema>;

export const deviceParams = z.strictObject({ deviceId: z.uuid() });

export const registerDeviceBody = z.strictObject({
  token: z.string().trim().min(1).max(4096),
  platform: z.enum(devicePlatforms),
});

export type RegisterDevice = z.output<typeof registerDeviceBody>;
