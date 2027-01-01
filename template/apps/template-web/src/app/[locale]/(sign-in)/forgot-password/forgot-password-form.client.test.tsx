import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { cleanup, render } from '../../../../../test/render.tsx';
import { textsIn } from '../../../../../test/texts.ts';
import { defaultLocale } from '../../../../i18n/locales.ts';
import { ForgotPasswordForm } from './forgot-password-form.client.tsx';

const auth = vi.hoisted(() => ({ requestPasswordReset: vi.fn() }));
const navigate = vi.hoisted(() => ({ localized: (path: string) => `/es${path}` }));

vi.mock('../../../../lib/auth-client.ts', () => ({ getAuthClient: () => auth }));
vi.mock('../../../../lib/navigate.ts', () => navigate);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = textsIn(defaultLocale);

async function askFor(email: string): Promise<void> {
  await userEvent.fill(page.getByRole('textbox', { name: t('forgotPassword.email') }), email);
  await userEvent.click(page.getByRole('button', { name: t('forgotPassword.submit') }));
}

describe('the form for a forgotten password', () => {
  it('asks for an address before it sends anything', async () => {
    await render(<ForgotPasswordForm next="/notes" />);

    await askFor('not-an-address');

    await expect.element(page.getByText(t('fields.email'))).toBeVisible();
    expect(auth.requestPasswordReset).not.toHaveBeenCalled();
  });

  it('names the page that the link opens, and says the same whether or not there is an account', async () => {
    auth.requestPasswordReset.mockResolvedValue({ data: { status: true }, error: null });
    await render(<ForgotPasswordForm next="/notes" />);

    await askFor(' ada@example.com ');

    await expect.element(page.getByRole('status')).toHaveTextContent(t('forgotPassword.sent'));
    expect(auth.requestPasswordReset).toHaveBeenCalledWith({
      email: 'ada@example.com',
      redirectTo: '/es/reset-password?next=%2Fnotes',
    });
    await expect.element(page.getByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps the form and says why when the link was not sent', async () => {
    auth.requestPasswordReset
      .mockResolvedValueOnce({ data: null, error: { status: 429 } })
      .mockResolvedValueOnce({ data: null, error: { status: 500 } });
    await render(<ForgotPasswordForm next="/notes" />);

    await askFor('ada@example.com');
    await expect.element(page.getByRole('alert')).toHaveTextContent(t('problems.tooMany'));
    await askFor('ada@example.com');

    await expect.element(page.getByRole('alert')).toHaveTextContent(t('forgotPassword.failed'));
  });
});
