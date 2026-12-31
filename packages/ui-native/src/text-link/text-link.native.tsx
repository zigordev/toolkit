import { Pressable, type PressableProps, Text } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { type TextLinkAlign, textLinkStyles } from './style.ts';

export interface TextLinkProps extends Omit<PressableProps, 'children' | 'style'> {
  readonly children: string;
  readonly before?: string;
  readonly align?: TextLinkAlign;
}

export function TextLink({ children, before, align = 'start', ...pressable }: TextLinkProps) {
  const tokens = useTokens();
  return (
    <Pressable
      accessibilityRole="link"
      {...pressable}
      style={textLinkStyles(tokens, { align, pressed: false }).touch}
    >
      {({ pressed }) => {
        const styles = textLinkStyles(tokens, { align, pressed });
        return (
          <Text style={styles.text}>
            {before === undefined ? null : `${before} `}
            <Text style={styles.link}>{children}</Text>
          </Text>
        );
      }}
    </Pressable>
  );
}
