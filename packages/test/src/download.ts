import { setTimeout as sleep } from 'node:timers/promises';
import { getContainerRuntimeClient, getReaper, ImageName } from 'testcontainers';

const pauses: readonly number[] = [5, 15];

function isUnknownName(error: unknown): boolean {
  return error instanceof Error && 'statusCode' in error && error.statusCode === 404;
}

function reasonOf(error: unknown): string {
  return error instanceof Error ? error.message.trim() : String(error);
}

export async function tryDownload(
  name: string,
  download: () => Promise<void>,
  seconds: readonly number[] = pauses
): Promise<void> {
  const tries = seconds.length + 1;
  for (const [index, pause] of [...seconds, undefined].entries()) {
    try {
      return await download();
    } catch (error) {
      if (isUnknownName(error)) {
        throw error;
      }
      if (pause === undefined) {
        throw new Error(`Docker could not download ${name} in ${tries} tries`, { cause: error });
      }
      process.stderr.write(
        `Docker could not download ${name}: ${reasonOf(error)}. Try ${index + 2} of ${tries} starts in ${pause} seconds.\n`
      );
      await sleep(pause * 1000);
    }
  }
}

export async function downloadImages(image: string, seconds?: readonly number[]): Promise<void> {
  const client = await getContainerRuntimeClient();
  const wanted = ImageName.fromString(image);
  await tryDownload(
    image,
    async () => {
      await client.image.pull(wanted);
      if (!(await client.image.exists(wanted))) {
        throw new Error('the download broke off before the image was complete');
      }
    },
    seconds
  );
  await tryDownload(
    "Testcontainers' clean-up container",
    async () => {
      await getReaper(client);
    },
    seconds
  );
}
