import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadImages } from './download.ts';
import { postgresImage } from './postgres.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('downloadImages', () => {
  it('says nothing about an image that Docker already has', async () => {
    const write = vi.spyOn(process.stderr, 'write');

    await downloadImages(postgresImage);

    expect(write).not.toHaveBeenCalled();
  });

  it('asks a registry that does not answer three times', async () => {
    const write = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

    await expect(downloadImages('localhost:1/nothing:1', [0, 0])).rejects.toMatchObject({
      message: 'Docker could not download localhost:1/nothing:1 in 3 tries',
      cause: { statusCode: 500 },
    });
    expect(write).toHaveBeenCalledTimes(2);
  });
});
