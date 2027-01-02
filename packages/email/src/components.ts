import {
  createContext,
  createElement as h,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Text,
} from 'react-email';
import { themeOf } from './colors.ts';
import { logoPlace } from './fill.ts';
import { theme as templateTheme } from './generated/theme.ts';
import type { EmailProduct } from './product.ts';

const logoSize = 48;
const logoCorner = '10.8px';

export const Theme = createContext(templateTheme);

interface FrameProps {
  readonly lang?: string;
  readonly preview?: string;
  readonly footer?: ReactNode;
  readonly children?: ReactNode;
}

export interface EmailLayoutProps extends FrameProps {
  readonly product?: Pick<EmailProduct, 'name' | 'displayName'>;
}

function Header({ name }: { readonly name: string }): ReactElement {
  const { colors, fontSize, space } = useContext(Theme);
  return h(
    Row,
    null,
    h(
      Column,
      { width: logoSize, style: { paddingBottom: space.md } },
      h(Img, {
        src: logoPlace,
        alt: '',
        width: logoSize,
        height: logoSize,
        style: { borderRadius: logoCorner, backgroundColor: colors.accent },
      })
    ),
    h(
      Column,
      {
        style: {
          padding: `0 0 ${space.md} ${space.md}`,
          color: colors.text,
          fontSize: fontSize.xl,
          fontWeight: 600,
        },
      },
      name
    )
  );
}

export function EmailFrame({
  lang = 'en',
  name,
  preview,
  footer,
  children,
}: FrameProps & { readonly name?: string }): ReactElement {
  const theme = useContext(Theme);
  return h(
    Html,
    { lang, dir: 'ltr' },
    h(Head),
    preview === undefined ? null : h(Preview, null, preview),
    h(
      Body,
      {
        ...(name === undefined ? {} : { lang, dir: 'ltr' }),
        style: {
          margin: 0,
          backgroundColor: theme.colors.page,
          color: theme.colors.text,
          fontFamily: theme.font,
        },
      },
      h(
        Container,
        {
          style: {
            maxWidth: theme.width,
            margin: '0 auto',
            padding: `${theme.space.lg} ${theme.space.md}`,
          },
        },
        name === undefined ? null : h(Header, { name }),
        h(
          Section,
          {
            style: {
              backgroundColor: theme.colors.raised,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.radius.card,
              padding: theme.space.lg,
            },
          },
          children
        ),
        footer
      )
    )
  );
}

export function EmailLayout({ product, ...frame }: EmailLayoutProps): ReactElement {
  return product === undefined
    ? h(EmailFrame, frame)
    : h(
        Theme,
        { value: themeOf(product.name) },
        h(EmailFrame, { ...frame, name: product.displayName })
      );
}

export function EmailHeading({ children }: { readonly children?: ReactNode }): ReactElement {
  const theme = useContext(Theme);
  return h(
    Heading,
    {
      as: 'h1',
      style: {
        margin: `0 0 ${theme.space.md}`,
        color: theme.colors.text,
        fontSize: theme.fontSize.xl,
        lineHeight: '1.3',
      },
    },
    children
  );
}

export function EmailText({
  children,
  tone = 'default',
}: {
  readonly children?: ReactNode;
  readonly tone?: 'default' | 'muted';
}): ReactElement {
  const theme = useContext(Theme);
  return h(
    Text,
    {
      style: {
        margin: `0 0 ${theme.space.md}`,
        color: tone === 'muted' ? theme.colors.muted : theme.colors.text,
        fontSize: theme.fontSize.md,
        lineHeight: '1.5',
      },
    },
    children
  );
}

export function EmailButton({
  href,
  children,
}: {
  readonly href: string;
  readonly children?: ReactNode;
}): ReactElement {
  const theme = useContext(Theme);
  return h(
    Button,
    {
      href,
      style: {
        display: 'inline-block',
        padding: `${theme.space.sm} ${theme.space.md}`,
        borderRadius: theme.radius.button,
        backgroundColor: theme.colors.accent,
        color: theme.colors.accentOn,
        fontSize: theme.fontSize.md,
        fontWeight: 600,
        textDecoration: 'none',
      },
    },
    children
  );
}

export function EmailCode({ children }: { readonly children?: ReactNode }): ReactElement {
  const theme = useContext(Theme);
  return h(
    Text,
    {
      style: {
        margin: 0,
        padding: theme.space.md,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: theme.radius.button,
        backgroundColor: theme.colors.page,
        color: theme.colors.text,
        fontSize: theme.fontSize.code,
        fontWeight: 600,
        letterSpacing: '0.2em',
        lineHeight: '1.3',
        textAlign: 'center',
        textIndent: '0.2em',
      },
    },
    children
  );
}

export function EmailFooter({ children }: { readonly children?: ReactNode }): ReactElement {
  const theme = useContext(Theme);
  return h(
    'div',
    null,
    h(Hr, {
      style: { margin: `${theme.space.lg} 0 ${theme.space.md}`, borderColor: theme.colors.border },
    }),
    h(
      Text,
      {
        style: {
          margin: 0,
          color: theme.colors.muted,
          fontSize: theme.fontSize.sm,
          textAlign: 'center',
        },
      },
      children
    )
  );
}
