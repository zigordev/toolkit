import { type ApiPlugin, forbidden, problemResponses } from '@zigordev/api';
import type { FastifyRequest } from 'fastify';
import * as z from 'zod';
import { type Database, devicesRepository } from './repository.ts';
import { deviceParams, deviceSchema, registerDeviceBody } from './schemas.ts';
import { devicesService } from './service.ts';

export interface DevicesOptions {
  readonly db: Database;
}

function ownerOf(request: FastifyRequest): string {
  if (!request.user) {
    throw forbidden('This route answers a signed-in person, not an API key.');
  }
  return request.user.id;
}

export const devices: ApiPlugin<DevicesOptions> = async (app, options) => {
  const service = devicesService(devicesRepository(options.db));
  const tags = ['devices'];

  app.post(
    '',
    {
      schema: {
        summary: 'Register a phone for push',
        description:
          "Keeps the phone's push token for the person who is signed in, so the product can send them push messages. A token already known moves to this person, and answers 200 with the device it has.",
        tags,
        operationId: 'registerDevice',
        body: registerDeviceBody,
        response: { 200: deviceSchema, 201: deviceSchema, ...problemResponses(400, 401, 403) },
      },
    },
    async (request, reply) => {
      const { device, created } = await service.register(request.body, ownerOf(request));
      request.log.info({ event: 'device.registered', deviceId: device.id, created });
      return reply
        .code(created ? 201 : 200)
        .header('location', `/api/v1/devices/${device.id}`)
        .send(device);
    }
  );

  app.delete(
    '/:deviceId',
    {
      schema: {
        summary: 'Stop push to a phone',
        description:
          'Forgets a phone of the person who is signed in, as when they sign out on it. Any other device answers 404.',
        tags,
        operationId: 'removeDevice',
        params: deviceParams,
        response: {
          204: z.null().describe('The device is forgotten.'),
          ...problemResponses(400, 401, 403, 404),
        },
      },
    },
    async (request, reply) => {
      await service.remove(request.params.deviceId, ownerOf(request));
      request.log.info({ event: 'device.removed', deviceId: request.params.deviceId });
      return reply.code(204).send(null);
    }
  );
};
