import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';

export function itemsOf(children: ReactNode): readonly ReactElement[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return [];
    }
    if (child.type !== Fragment) {
      return [child];
    }
    return itemsOf(child.props.children).map((item) =>
      cloneElement(item, { key: `${child.key}${item.key}` })
    );
  });
}
