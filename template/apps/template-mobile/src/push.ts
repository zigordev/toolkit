export type Permission = 'granted' | 'denied' | 'undetermined';

export type Platform = 'android' | 'ios';

export interface PushDevice {
  readonly platform: Platform;
  prepare(channelName: string): Promise<void>;
  permission(): Promise<Permission>;
  ask(): Promise<Permission>;
  token(): Promise<string>;
}

export type Register = (token: string, platform: Platform) => Promise<string | undefined>;

export type PushState = 'on' | 'denied' | 'unavailable' | 'failed';

export interface PushOutcome {
  readonly state: PushState;
  readonly deviceId?: string;
}

export type PushTextKey = `push.${PushState}`;

export async function turnOnPush(
  device: PushDevice,
  register: Register,
  channelName: string
): Promise<PushOutcome> {
  try {
    await device.prepare(channelName);
  } catch {
    return { state: 'unavailable' };
  }
  let permission = await device.permission();
  if (permission === 'undetermined') {
    permission = await device.ask();
  }
  if (permission !== 'granted') {
    return { state: 'denied' };
  }
  let token: string;
  try {
    token = await device.token();
  } catch {
    return { state: 'unavailable' };
  }
  const deviceId = await register(token, device.platform);
  return deviceId === undefined ? { state: 'failed' } : { state: 'on', deviceId };
}

export function pushTextOf(state: PushState): PushTextKey {
  return `push.${state}`;
}

export interface DeviceMemory {
  read(): Promise<string | null>;
  write(deviceId: string): Promise<void>;
  clear(): Promise<void>;
}

export async function rememberDevice(memory: DeviceMemory, outcome: PushOutcome): Promise<void> {
  if (outcome.deviceId === undefined) {
    return;
  }
  await memory.write(outcome.deviceId).catch(() => undefined);
}

export async function stopPush(
  memory: DeviceMemory,
  remove: (deviceId: string) => Promise<void>
): Promise<void> {
  const deviceId = await memory.read().catch(() => null);
  if (deviceId === null) {
    return;
  }
  await remove(deviceId).catch(() => undefined);
  await memory.clear().catch(() => undefined);
}
