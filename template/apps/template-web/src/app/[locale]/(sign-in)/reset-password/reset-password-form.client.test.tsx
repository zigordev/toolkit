import type { ComponentPropsWithRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { cleanup, render } from '../../../../../test/render.tsx';
import { textsIn } from '../../../../../test/texts.ts';
import { defaultLocale } from '../../../../i18n/locales.ts';
import { ResetPasswordForm } from './reset-password-form.client.tsx';

const auth = vi.hoisted(() => ({ resetPassword: vi.fn() }));

vi.mock('../../../../lib/auth-client.ts', () => ({ getAuthClient: () => auth }));
vi.mock('../../../../lib/link.ts', () => ({
  Link: (props: ComponentPropsWithRef<'a'>) => <a {...props} data-next-link="" />,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const t = textsIn(defaultLocale);

async function choose(password: string): Promise<void> {
  await userEvent.fill(page.getByLabelText(t('resetPassword.password')), password);
  await userEvent.click(page.getByRole('button', { name: t('resetPassword.submit') }));
}

describe('the form for a new password', () => {
  it('refuses a password that is too short before it sends anything', async () => {
    await render(<ResetPasswordForm token="from-the-link" next="/notes" />);

    await choose('short');

    await expect.element(page.getByText(t('fields.tooShort', { min: 15 }))).toBeVisible();
    expect(auth.resetPassword).not.toHaveBeenCalled();
  });

  it('saves the password with the token of the link, and leads to sign-in with the page to open next', async () => {
    auth.resetPassword.mockResolvedValue({ data: { status: true }, error: null });
    await render(<ResetPasswordForm token="from-the-link" next="/notes" />);

    await choose('correct horse battery');

    await expect.element(page.getByRole('status')).toHaveTextContent(t('resetPassword.changed'));
    expect(auth.resetPassword).toHaveBeenCalledWith({
      newPassword: 'correct horse battery',
      token: 'from-the-link',
    });
    await expect
      .element(page.getByRole('link', { name: t('resetPassword.signIn') }))
      .toHaveAttribute('href', '/sign-in?next=%2Fnotes');
    await expect.element(page.getByLabelText(t('resetPassword.password'))).not.toBeInTheDocument();
  });

  it('offers a new link when this one was used already, or its hour is over', async () => {
    auth.resetPassword.mockResolvedValue({ data: null, error: { code: 'INVALID_TOKEN' } });
    await render(<ResetPasswordForm token="used" next="/notes" />);

    await choose('correct horse battery');

    await expect.element(page.getByRole('alert')).toHaveTextContent(t('resetPassword.oldLink'));
    await expect
      .element(page.getByRole('link', { name: t('resetPassword.newLink') }))
      .toHaveAttribute('href', '/forgot-password?next=%2Fnotes');
  });

  it('keeps the form and says so when the password was not saved', async () => {
    auth.resetPassword.mockResolvedValue({ data: null, error: { status: 500 } });
    await render(<ResetPasswordForm token="from-the-link" next="/notes" />);

    await choose('correct horse battery');

    await expect.element(page.getByRole('alert')).toHaveTextContent(t('resetPassword.failed'));
    await expect.element(page.getByLabelText(t('resetPassword.password'))).toBeVisible();
  });
});
