import { Children, createContext, isValidElement, type ReactNode, useContext } from 'react';
import { Image, Text, View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { initialsOf } from './initials.ts';
import {
  type AvatarGroupSurface,
  type AvatarInGroup,
  type AvatarShape,
  type AvatarSize,
  avatarGroupStyles,
  avatarStyles,
} from './style.ts';

const GroupSlot = createContext<AvatarInGroup | undefined>(undefined);

export interface AvatarProps {
  readonly name: string;
  readonly initials?: string;
  readonly label?: string;
  readonly src?: string;
  readonly size?: AvatarSize;
  readonly shape?: AvatarShape;
  readonly testID?: string;
}

export function Avatar({
  name,
  initials,
  label,
  src,
  size = 'md',
  shape = 'round',
  testID,
}: AvatarProps) {
  const group = useContext(GroupSlot);
  const styles = avatarStyles(useTokens(), { size, shape, group });
  const named = group === undefined && label !== undefined && label !== '';
  return (
    <View
      accessible={named}
      accessibilityRole={named ? 'image' : undefined}
      accessibilityLabel={named ? label : undefined}
      accessibilityElementsHidden={!named}
      importantForAccessibility={named ? 'yes' : 'no-hide-descendants'}
      style={styles.avatar}
      {...(testID === undefined ? {} : { testID })}
    >
      <Text allowFontScaling={false} style={styles.initials}>
        {initials ?? initialsOf(name)}
      </Text>
      {src ? <Image source={{ uri: src }} style={styles.photo} /> : null}
    </View>
  );
}

export interface AvatarGroupProps {
  readonly label: string;
  readonly surface?: AvatarGroupSurface;
  readonly children: ReactNode;
  readonly testID?: string;
}

export function AvatarGroup({ label, surface = 'raised', children, testID }: AvatarGroupProps) {
  const styles = avatarGroupStyles();
  const avatars = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.holder}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        style={styles.group}
        {...(testID === undefined ? {} : { testID })}
      >
        {avatars.map((avatar, index) => (
          <GroupSlot key={avatar.key} value={{ surface, first: index === 0 }}>
            {avatar}
          </GroupSlot>
        ))}
      </View>
    </View>
  );
}
