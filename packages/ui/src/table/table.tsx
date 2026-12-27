import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '../internal/class-names.ts';

export type TableLayout = 'scroll' | 'stack';

export type TableProps = Omit<ComponentPropsWithRef<'table'>, 'className' | 'children'> & {
  caption: string;
  layout?: TableLayout;
  className?: string;
  children: ReactNode;
};

export type TableHeadProps = Omit<ComponentPropsWithRef<'thead'>, 'className'> & {
  className?: string;
};

export type TableBodyProps = Omit<ComponentPropsWithRef<'tbody'>, 'className'> & {
  className?: string;
};

export type TableFootProps = Omit<ComponentPropsWithRef<'tfoot'>, 'className'> & {
  className?: string;
};

export type TableRowProps = Omit<ComponentPropsWithRef<'tr'>, 'className' | 'aria-current'> & {
  current?: boolean;
  className?: string;
};

export type TableHeaderCellProps = Omit<ComponentPropsWithRef<'th'>, 'className' | 'scope'> & {
  numeric?: boolean;
  className?: string;
};

export type TableCellProps = Omit<ComponentPropsWithRef<'td'>, 'className' | 'scope'> & {
  label?: string;
  numeric?: boolean;
  prose?: boolean;
  rowHeader?: boolean;
  className?: string;
};

export function Table({ caption, layout = 'scroll', className, children, ...props }: TableProps) {
  return (
    <section
      className={classNames('ds-table', className)}
      data-layout={layout}
      aria-label={caption}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a table wider than the page scrolls inside this frame, and a keyboard can only scroll it once the frame takes the focus
      tabIndex={0}
    >
      <table {...props} className="ds-table__table">
        <caption className="ds-table__caption">{caption}</caption>
        {children}
      </table>
    </section>
  );
}

export function TableHead({ className, ...props }: TableHeadProps) {
  return <thead {...props} className={classNames('ds-table__head', className)} />;
}

export function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody {...props} className={classNames('ds-table__body', className)} />;
}

export function TableFoot({ className, ...props }: TableFootProps) {
  return <tfoot {...props} className={classNames('ds-table__foot', className)} />;
}

export function TableRow({ current = false, className, ...props }: TableRowProps) {
  return (
    <tr
      {...props}
      className={classNames('ds-table__row', className)}
      aria-current={current ? 'true' : undefined}
    />
  );
}

export function TableHeaderCell({
  numeric = false,
  className,
  children,
  ...props
}: TableHeaderCellProps) {
  return (
    <th
      {...props}
      scope="col"
      className={classNames('ds-table__header', className)}
      data-numeric={numeric ? '' : undefined}
    >
      {children}
    </th>
  );
}

export function TableCell({
  label,
  numeric = false,
  prose = false,
  rowHeader = false,
  className,
  children,
  ...props
}: TableCellProps) {
  const shared = {
    className: classNames('ds-table__cell', className),
    'data-label': label,
    'data-numeric': numeric ? '' : undefined,
    'data-prose': prose ? '' : undefined,
  };
  const value = <span className="ds-table__value">{children}</span>;
  return rowHeader ? (
    <th {...props} {...shared} scope="row">
      {value}
    </th>
  ) : (
    <td {...props} {...shared}>
      {value}
    </td>
  );
}
