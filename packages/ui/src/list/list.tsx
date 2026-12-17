import {
  type ComponentPropsWithRef,
  cloneElement,
  createElement,
  type ReactElement,
  type ReactNode,
} from 'react';
import { classNames } from '../internal/class-names.ts';

export type ListProps = Omit<ComponentPropsWithRef<'ul'>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

interface RowParts {
  title: ReactNode;
  detail?: ReactNode;
  position?: ReactNode;
  lead?: ReactNode;
  value?: ReactNode;
  end?: ReactNode;
  current?: boolean;
  className?: string;
}

export type ListRowLinkProps = RowParts &
  Omit<ComponentPropsWithRef<'a'>, keyof RowParts | 'children'> & {
    render?: never;
  };

export type ListRowRenderProps = RowParts & {
  render: ReactElement;
};

export type ListRowProps = ListRowLinkProps | ListRowRenderProps;

interface RowElementProps {
  readonly className?: string;
  readonly children?: ReactNode;
  readonly 'aria-current'?: 'true';
}

function filled(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false;
}

function parts({ title, detail, position, lead, value, end }: RowParts) {
  return (
    <>
      {filled(position) ? <span className="ds-list-row__position">{position}</span> : null}
      {filled(lead) ? <span className="ds-list-row__lead">{lead}</span> : null}
      <span className="ds-list-row__text">
        <span className="ds-list-row__title">{title}</span>
        {filled(detail) ? <span className="ds-list-row__detail">{detail}</span> : null}
      </span>
      {filled(value) ? <span className="ds-list-row__value">{value}</span> : null}
      {filled(end) ? <span className="ds-list-row__end">{end}</span> : null}
    </>
  );
}

function renderedRow({ render, current = false, className, ...content }: ListRowRenderProps) {
  const element = render as ReactElement<RowElementProps>;
  return cloneElement(element, {
    className: classNames(element.props.className, 'ds-list-row', className),
    'aria-current': current ? 'true' : undefined,
    children: parts(content),
  });
}

function nativeRow({
  title,
  detail,
  position,
  lead,
  value,
  end,
  current = false,
  className,
  ...props
}: ListRowLinkProps) {
  return createElement(
    props.href === undefined ? 'div' : 'a',
    {
      ...props,
      className: classNames('ds-list-row', className),
      'aria-current': current ? 'true' : undefined,
    },
    parts({ title, detail, position, lead, value, end })
  );
}

export function List({ className, children, ...props }: ListProps) {
  return (
    <ul {...props} className={classNames('ds-list', className)}>
      {children}
    </ul>
  );
}

export function ListRow(props: ListRowProps) {
  return (
    <li className="ds-list__item">
      {props.render === undefined ? nativeRow(props) : renderedRow(props)}
    </li>
  );
}
