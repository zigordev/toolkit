import { createElement, Fragment, isValidElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { itemsOf } from './items.ts';

function Item({ name }: { readonly name: string }) {
  return name;
}

function Entry({ name }: { readonly name: string }) {
  return createElement(Item, { name });
}

function namesOf(children: ReactNode): readonly (string | undefined)[] {
  return itemsOf(children).map((item) =>
    isValidElement<{ readonly name?: string }>(item) ? item.props.name : undefined
  );
}

describe('itemsOf', () => {
  it('takes each element of a list as one item, in order', () => {
    expect(
      namesOf([
        createElement(Item, { key: 'a', name: 'Role' }),
        createElement(Item, { key: 'b', name: 'When' }),
      ])
    ).toEqual(['Role', 'When']);
  });

  it('opens a fragment, so each element inside it is an item of its own', () => {
    expect(
      namesOf([
        createElement(Item, { key: 'a', name: 'Role' }),
        createElement(
          Fragment,
          { key: 'owner' },
          createElement(Item, { name: 'Plan' }),
          createElement(Item, { name: 'Billing' })
        ),
      ])
    ).toEqual(['Role', 'Plan', 'Billing']);
  });

  it('opens a fragment inside a fragment, and one that holds a list', () => {
    expect(
      namesOf(
        createElement(
          Fragment,
          null,
          createElement(Fragment, null, createElement(Item, { name: 'Plan' })),
          ['Billing', 'Seats'].map((name) => createElement(Item, { key: name, name }))
        )
      )
    ).toEqual(['Plan', 'Billing', 'Seats']);
  });

  it('keeps a component that draws an item as one item, as it cannot see inside it', () => {
    const items = itemsOf([
      createElement(Entry, { key: 'a', name: 'Run 41' }),
      createElement(Entry, { key: 'b', name: 'Run 42' }),
    ]);
    expect(items.map((item) => item.type)).toEqual([Entry, Entry]);
  });

  it('gives every item a key of its own, also inside fragments', () => {
    const keys = itemsOf([
      createElement(Item, { key: 'a', name: 'Role' }),
      createElement(Fragment, { key: 'b' }, createElement(Item, { name: 'Plan' })),
      createElement(
        Fragment,
        null,
        createElement(Item, { name: 'Billing' }),
        createElement(Item, { name: 'Seats' })
      ),
    ]).map((item) => item.key);
    expect(new Set(keys).size).toBe(4);
    expect(keys.every((key) => typeof key === 'string' && key !== '')).toBe(true);
  });

  it('skips what is not an element: words, numbers and nothing', () => {
    expect(
      namesOf([
        'Role',
        3,
        null,
        false,
        undefined,
        createElement(Item, { key: 'a', name: 'When' }),
        createElement(Fragment, { key: 'b' }, 'Plan', null),
      ])
    ).toEqual(['When']);
    expect(itemsOf(null)).toEqual([]);
  });
});
