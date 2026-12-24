import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tryDownload } from './download.ts';

const unreachable = Object.assign(
  new Error(
    '(HTTP code 500) server error - failed to do request: Get "https://registry-1.docker.io/v2/apache/kafka/manifests/4.4.0": net/http: TLS handshake timeout '
  ),
  { statusCode: 500 }
);
const unknown = Object.assign(new Error('(HTTP code 404) unexpected - postgres:81: not found'), {
  statusCode: 404,
});

let lines: string[];

beforeEach(() => {
  lines = [];
  vi.spyOn(process.stderr, 'write').mockImplementation((line) => {
    lines.push(String(line));
    return true;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('tryDownload', () => {
  it('asks once, and says nothing, when the download works', async () => {
    const download = vi.fn(async () => {});

    await tryDownload('postgres:18-alpine', download, [0, 0]);

    expect(download).toHaveBeenCalledTimes(1);
    expect(lines).toEqual([]);
  });

  it('asks again after a failed download, and says why', async () => {
    const download = vi
      .fn(async () => {})
      .mockRejectedValueOnce(unreachable)
      .mockRejectedValueOnce('no answer');

    await tryDownload('apache/kafka:4.4.0', download, [0.001, 0.002]);

    expect(download).toHaveBeenCalledTimes(3);
    expect(lines).toEqual([
      'Docker could not download apache/kafka:4.4.0: (HTTP code 500) server error - failed to do request: Get "https://registry-1.docker.io/v2/apache/kafka/manifests/4.4.0": net/http: TLS handshake timeout. Try 2 of 3 starts in 0.001 seconds.\n',
      'Docker could not download apache/kafka:4.4.0: no answer. Try 3 of 3 starts in 0.002 seconds.\n',
    ]);
  });

  it('gives up after the last try, with the last error as the cause', async () => {
    const download = vi.fn(async () => {
      throw unreachable;
    });

    await expect(tryDownload('apache/kafka:4.4.0', download, [0, 0])).rejects.toMatchObject({
      message: 'Docker could not download apache/kafka:4.4.0 in 3 tries',
      cause: unreachable,
    });
    expect(download).toHaveBeenCalledTimes(3);
    expect(lines).toHaveLength(2);
  });

  it('fails at once on a name that the registry does not know', async () => {
    const download = vi.fn(async () => {
      throw unknown;
    });

    await expect(tryDownload('postgres:81', download, [0, 0])).rejects.toBe(unknown);
    expect(download).toHaveBeenCalledTimes(1);
    expect(lines).toEqual([]);
  });
});
