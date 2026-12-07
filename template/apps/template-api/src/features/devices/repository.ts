import { and, eq, getTableColumns, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { devices } from '../../db/schema.ts';
import type { RegisterDevice } from './schemas.ts';

export type DeviceRow = typeof devices.$inferSelect;
export type Database = NodePgDatabase<{ devices: typeof devices }>;

export interface Registered {
  readonly row: DeviceRow;
  readonly created: boolean;
}

export function devicesRepository(db: Database) {
  return {
    async register(device: RegisterDevice, ownerId: string): Promise<Registered> {
      const [registered] = await db
        .insert(devices)
        .values({ ...device, ownerId })
        .onConflictDoUpdate({
          target: devices.token,
          set: { ownerId, platform: device.platform, updatedAt: sql`now()` },
        })
        .returning({ ...getTableColumns(devices), created: sql<boolean>`(xmax = 0)` });
      if (registered === undefined) {
        throw new Error('The database returned no row for the registered device');
      }
      const { created, ...row } = registered;
      return { row, created };
    },
    async remove(deviceId: string, ownerId: string): Promise<boolean> {
      const removed = await db
        .delete(devices)
        .where(and(eq(devices.id, deviceId), eq(devices.ownerId, ownerId)))
        .returning({ id: devices.id });
      return removed.length > 0;
    },
  };
}

export type DevicesRepository = ReturnType<typeof devicesRepository>;
