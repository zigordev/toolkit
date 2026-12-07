import { notFound } from '@zigordev/api';
import type { DeviceRow, DevicesRepository } from './repository.ts';
import type { Device, RegisterDevice } from './schemas.ts';

function toDevice(row: DeviceRow): Device {
  return {
    id: row.id,
    platform: row.platform,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function devicesService(repository: DevicesRepository) {
  return {
    async register(
      device: RegisterDevice,
      ownerId: string
    ): Promise<{ device: Device; created: boolean }> {
      const { row, created } = await repository.register(device, ownerId);
      return { device: toDevice(row), created };
    },
    async remove(deviceId: string, ownerId: string): Promise<void> {
      if (!(await repository.remove(deviceId, ownerId))) {
        throw notFound('device.not_found', 'No device of yours has this id.', { deviceId });
      }
    },
  };
}
