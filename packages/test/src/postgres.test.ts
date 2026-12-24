import { describe, expect, it, vi } from 'vitest';
import { databaseUrl, postgresImage, startPostgres } from './postgres.ts';

vi.mock('./download.ts', () => ({
  downloadImages: async (image: string) => {
    throw new Error(`no ${image}`);
  },
}));

describe('databaseUrl', () => {
  it('names another database on the same server, with the same sign-in', () => {
    expect(databaseUrl('postgres://test:test@127.0.0.1:5432/app_template', 'postgres')).toBe(
      'postgres://test:test@127.0.0.1:5432/postgres'
    );
  });

  it('encodes a name that a URL cannot hold as it is', () => {
    expect(databaseUrl('postgres://test@db:5432/one', 'a b/c')).toBe(
      'postgres://test@db:5432/a%20b%2Fc'
    );
  });

  it('keeps the settings in the query', () => {
    expect(databaseUrl('postgres://db:5432/one?sslmode=disable', 'two')).toBe(
      'postgres://db:5432/two?sslmode=disable'
    );
  });
});

describe('startPostgres', () => {
  it('downloads its image before it starts anything', async () => {
    await expect(startPostgres()).rejects.toThrow(`no ${postgresImage}`);
    await expect(startPostgres({ image: 'postgres:18.7' })).rejects.toThrow('no postgres:18.7');
  });
});

describe('postgresImage', () => {
  it('is PostgreSQL 18, the major version production runs', () => {
    expect(postgresImage).toMatch(/^postgres:18(-|$)/);
  });
});
