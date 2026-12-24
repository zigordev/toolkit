import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type EntryListProps = Omit<ComponentPropsWithRef<'ul'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export type EntryItemProps = Omit<
  ComponentPropsWithRef<'li'>,
  'className' | 'title' | 'children'
> & {
  title: ReactNode;
  lead?: ReactNode;
  end?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function EntryList({ className, children, ...props }: EntryListProps) {
  return (
    <ul {...props} className={classNames('ds-entry-list', className)}>
      {children}
    </ul>
  );
}

export function EntryItem({ title, lead, end, className, children, ...props }: EntryItemProps) {
  return (
    <li {...props} className={classNames('ds-entry', className)}>
      {lead ? <div className="ds-entry__lead">{lead}</div> : null}
      <div className="ds-entry__main">
        <div className="ds-entry__text">
          <h3 className="ds-entry__title">{title}</h3>
          {children ? <div className="ds-entry__content">{children}</div> : null}
        </div>
        {end ? <div className="ds-entry__end">{end}</div> : null}
      </div>
    </li>
  );
}
