import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Avatar } from '../avatar/avatar.tsx';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Icon } from '../icon/icon.tsx';
import { List, ListRow } from '../list/list.tsx';
import { Pill } from '../pill/pill.tsx';
import { Tile, Tiles } from '../tile/tile.tsx';
import { AppPicture } from './app-picture.tsx';

const half: CSSProperties = {
  inlineSize: 'calc(var(--ds-size-container-xs) + var(--ds-space-16))',
  maxInlineSize: '100%',
};

function tokenColour(token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty('color', `var(${token})`);
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): Element {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

const matchday = (
  <>
    <Tiles layout="row">
      <Tile label="Points" value="117" />
      <Tile label="Position" value="3rd" />
      <Tile label="Picks left" value="2" />
    </Tiles>
    <Card
      label="Today, 18:00"
      title="France – Brazil"
      end={<Pill tone="success">+5 points</Pill>}
    />
    <Card title="Standings" end={<Button size="sm">See all</Button>}>
      <List>
        <ListRow position={1} title="Ane" value="124" />
        <ListRow position={2} title="Leo" value="121" />
        <ListRow position={3} title="Marta" value="117" current />
      </List>
    </Card>
  </>
);

const meta = {
  title: 'Components/AppPicture',
  component: AppPicture,
  args: {
    label: 'The matchday of an office pool, as an example',
    start: (
      <>
        <Icon name="trophy" />
        Office pool
      </>
    ),
    end: <Avatar name="Marta Ruiz" size="sm" />,
    title: 'Matchday 12',
    children: matchday,
  },
  decorators: [
    (Story) => (
      <div style={half}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AppPicture>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OfAPage: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const picture = canvas.getByRole('img', {
      name: 'The matchday of an office pool, as an example',
    });
    const title = one(picture, '.ds-app-picture__title');
    const tile = one(picture, '.ds-tile');
    const button = one(picture, 'button');
    await expect(picture).toHaveTextContent('Office pool');
    await expect(getComputedStyle(picture).borderTopColor).toBe(
      tokenColour('--ds-color-border-default')
    );
    await expect(getComputedStyle(picture).boxShadow).not.toBe('none');
    await expect(box(title).left).toBeCloseTo(box(tile).left, 0);
    await expect(one(picture, '.ds-app-picture__window')).toHaveAttribute('inert');
    await userEvent.tab();
    await expect(document.activeElement).not.toBe(button);
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <AppPicture label="A page of Gpool" start="Office pool" className="picture">
          Matchday 12
        </AppPicture>
      )
    ).toBe(
      '<div class="ds-app-picture picture" role="img" aria-label="A page of Gpool"><div class="ds-app-picture__window" inert=""><div class="ds-app-picture__bar"><div class="ds-app-picture__start">Office pool</div></div><div class="ds-app-picture__page">Matchday 12</div></div></div>'
    );
  },
};
