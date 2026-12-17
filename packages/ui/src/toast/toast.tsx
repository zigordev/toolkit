'use client';

import { Toast as Base } from '@base-ui/react/toast';
import { type ReactNode, useMemo } from 'react';
import { Icon, type IconName } from '../icon/icon.tsx';

export type ToastTone = 'neutral' | 'success' | 'danger';

export interface ToastAction {
  readonly label: string;
  readonly onClick: () => void;
  readonly icon?: IconName;
}

export interface ToastOptions {
  readonly message: string;
  readonly description?: string;
  readonly tone?: ToastTone;
  readonly action?: ToastAction;
  readonly timeout?: number;
}

export interface ToastControls {
  readonly show: (options: ToastOptions) => string;
  readonly close: (id: string) => void;
}

export interface ToastProviderProps {
  readonly label: string;
  readonly timeout?: number;
  readonly limit?: number;
  readonly children?: ReactNode;
}

const icons: Partial<Record<string, IconName>> = {
  success: 'circle-check',
  danger: 'circle-alert',
};

function checkTimeout(timeout: number | undefined): void {
  if (timeout !== undefined && !(timeout > 0)) {
    throw new RangeError(
      `A toast closes by itself, so its timeout is a number of milliseconds above 0, not ${timeout}`
    );
  }
}

function actionContent({ icon, label }: ToastAction): ReactNode {
  return (
    <>
      {icon ? <Icon name={icon} className="ds-toast__action-icon" /> : null}
      {label}
    </>
  );
}

export function useToast(): ToastControls {
  const { add, close } = Base.useToastManager();
  return useMemo(
    () => ({
      show({ message, description, tone = 'neutral', action, timeout }) {
        checkTimeout(timeout);
        let id = '';
        id = add({
          title: message,
          description,
          type: tone,
          timeout,
          actionProps: action
            ? {
                children: actionContent(action),
                onClick: () => {
                  action.onClick();
                  close(id);
                },
              }
            : undefined,
        });
        return id;
      },
      close,
    }),
    [add, close]
  );
}

function Toasts() {
  const { toasts } = Base.useToastManager();
  return toasts.map((toast) => {
    const icon = icons[String(toast.type)];
    return (
      <Base.Root key={toast.id} toast={toast} className="ds-toast">
        <Base.Content className="ds-toast__content">
          {icon ? <Icon name={icon} className="ds-toast__icon" /> : null}
          <div className="ds-toast__text">
            <Base.Title className="ds-toast__message" render={<p />} />
            <Base.Description className="ds-toast__description" />
          </div>
          <Base.Action className="ds-toast__action" />
        </Base.Content>
      </Base.Root>
    );
  });
}

export function ToastProvider({ label, timeout = 5000, limit = 3, children }: ToastProviderProps) {
  checkTimeout(timeout);
  return (
    <Base.Provider timeout={timeout} limit={limit}>
      {children}
      <Base.Portal>
        <Base.Viewport className="ds-toast-viewport" aria-label={label}>
          <Toasts />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  );
}
