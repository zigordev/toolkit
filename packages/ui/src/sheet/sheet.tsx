'use client';

import { Dialog } from '@base-ui/react/dialog';
import { Drawer } from '@base-ui/react/drawer';
import {
  type ComponentType,
  type ReactElement,
  type ReactNode,
  useCallback,
  useState,
} from 'react';
import { Button } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { useMediaQuery } from '../internal/use-media-query.ts';

export type SheetSize = 'sm' | 'md';

export interface SheetProps {
  readonly title: string;
  readonly closeLabel: string;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly trigger?: ReactElement;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly footer?: ReactNode;
  readonly size?: SheetSize;
  readonly className?: string;
  readonly children?: ReactNode;
}

interface Parts {
  readonly Title: ComponentType<{ className?: string; children?: ReactNode }>;
  readonly Description: ComponentType<{ className?: string; children?: ReactNode }>;
  readonly Close: ComponentType<{ render: ReactElement }>;
}

const drawerParts: Parts = {
  Title: Drawer.Title,
  Description: Drawer.Description,
  Close: Drawer.Close,
};

const dialogParts: Parts = {
  Title: Dialog.Title,
  Description: Dialog.Description,
  Close: Dialog.Close,
};

interface InsideProps
  extends Pick<
    SheetProps,
    'title' | 'closeLabel' | 'label' | 'description' | 'footer' | 'children'
  > {
  readonly parts: Parts;
  readonly body: (inner: ReactNode) => ReactNode;
}

function Inside({
  parts,
  title,
  closeLabel,
  label,
  description,
  footer,
  children,
  body,
}: InsideProps) {
  const { Title, Description, Close } = parts;
  return (
    <>
      <div className="ds-sheet__head">
        <div className="ds-sheet__heading">
          {label ? <p className="ds-sheet__label">{label}</p> : null}
          <Title className="ds-sheet__title">{title}</Title>
        </div>
        <Close
          render={
            <Button iconOnly aria-label={closeLabel} variant="ghost" tone="neutral" size="lg">
              <Icon name="x" />
            </Button>
          }
        />
      </div>
      {body(
        <div className="ds-sheet__inner">
          {description ? (
            <Description className="ds-sheet__description">{description}</Description>
          ) : null}
          {children}
        </div>
      )}
      {footer ? <div className="ds-sheet__foot">{footer}</div> : null}
    </>
  );
}

function useScrolls() {
  const [scrolls, setScrolls] = useState(false);
  const watch = useCallback((body: HTMLDivElement) => {
    const measure = () => setScrolls(body.scrollHeight > body.clientHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    for (const child of Array.from(body.children)) {
      observer.observe(child);
    }
    return () => observer.disconnect();
  }, []);
  return [scrolls, watch] as const;
}

export function Sheet({
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  size = 'md',
  className,
  ...inside
}: SheetProps) {
  const phone = useMediaQuery('(width < 37.5rem)', true);
  const [scrolls, watch] = useScrolls();
  const tabIndex = scrolls ? 0 : undefined;
  const change = (next: boolean) => onOpenChange?.(next);
  const popup = classNames('ds-sheet', className);

  if (phone) {
    return (
      <Drawer.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={change}
        swipeDirection="down"
      >
        {trigger ? <Drawer.Trigger render={trigger} /> : null}
        <Drawer.VirtualKeyboardProvider>
          <Drawer.Portal>
            <Drawer.Backdrop className="ds-sheet__backdrop" />
            <Drawer.Viewport className="ds-sheet__viewport">
              <Drawer.Popup className={popup} data-size={size}>
                <span className="ds-sheet__handle" aria-hidden="true" />
                <Inside
                  {...inside}
                  parts={drawerParts}
                  body={(inner) => (
                    <Drawer.Content ref={watch} className="ds-sheet__body" tabIndex={tabIndex}>
                      {inner}
                    </Drawer.Content>
                  )}
                />
              </Drawer.Popup>
            </Drawer.Viewport>
          </Drawer.Portal>
        </Drawer.VirtualKeyboardProvider>
      </Drawer.Root>
    );
  }

  return (
    <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={change}>
      {trigger ? <Dialog.Trigger render={trigger} /> : null}
      <Dialog.Portal>
        <Dialog.Backdrop className="ds-sheet__backdrop" />
        <Dialog.Viewport className="ds-sheet__viewport">
          <Dialog.Popup className={popup} data-size={size}>
            <Inside
              {...inside}
              parts={dialogParts}
              body={(inner) => (
                <div ref={watch} className="ds-sheet__body" tabIndex={tabIndex}>
                  {inner}
                </div>
              )}
            />
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
