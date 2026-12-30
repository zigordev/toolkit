import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({
  createAuthClient: vi.fn((options: { readonly onTwoFactorRedirect: () => void }) => ({ options })),
}));
const navigate = vi.hoisted(() => ({ go: vi.fn() }));

vi.mock('@zigordev/auth/client', () => auth);
vi.mock('./navigate.ts', () => navigate);

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the auth client', () => {
  it('is made once', async () => {
    const { getAuthClient } = await import('./auth-client.ts');

    expect(getAuthClient()).toBe(getAuthClient());
    expect(auth.createAuthClient).toHaveBeenCalledOnce();
  });

  it.each([
    ['', '/two-factor'],
    ['?next=%2Fnotes%3Fstatus%3Dopen', '/two-factor?next=%2Fnotes%3Fstatus%3Dopen'],
    ['?next=%2F%2Fevil.example', '/two-factor?next=%2F'],
    ['?next=%2Fnotes&next=%2Faccount', '/two-factor?next=%2F'],
  ])('sends a person with a second step from /sign-in%s to %s', async (search, page) => {
    vi.stubGlobal('window', { location: { search } });
    const { getAuthClient } = await import('./auth-client.ts');
    getAuthClient();

    auth.createAuthClient.mock.lastCall?.[0].onTwoFactorRedirect();

    expect(navigate.go).toHaveBeenCalledWith(page);
  });
});
