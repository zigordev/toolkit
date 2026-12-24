import { useRef, useState } from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { initialsOf } from '../avatar/initials.ts';
import { Button } from '../button/button.native.tsx';
import { Icon } from '../icon/icon.native.tsx';
import { Pill } from '../pill/pill.native.tsx';
import type { PageLink, Place } from '../places/places.ts';
import { Sheet } from '../sheet/sheet.native.tsx';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import {
  currentName,
  type GroupSwitcherStyles,
  groupRowLabel,
  groupRowStyles,
  groupSwitcherStyles,
  type SwitcherGroup,
  switcherButton,
  switcherLabel,
} from './style.ts';

export interface GroupSwitcherProps {
  readonly label: string;
  readonly title: string;
  readonly closeLabel: string;
  readonly groups: readonly SwitcherGroup[];
  readonly current: string;
  readonly actions?: readonly Place[];
  readonly onSelect: (link: PageLink) => void;
  readonly testID?: string;
}

interface SwitcherButtonProps {
  readonly label: string;
  readonly name: string;
  readonly styles: GroupSwitcherStyles;
  readonly onPress?: (event: GestureResponderEvent) => void;
  readonly testID?: string | undefined;
}

function SwitcherButton({ label, name, styles, onPress, testID }: SwitcherButtonProps) {
  return (
    <View style={styles.holder}>
      <View style={styles.fit}>
        <Button
          {...switcherButton}
          accessibilityLabel={switcherLabel(label, name)}
          endIcon={<Icon name="chevrons-up-down" />}
          {...(onPress === undefined ? {} : { onPress })}
          {...(testID === undefined ? {} : { testID })}
        >
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
        </Button>
      </View>
    </View>
  );
}

interface GroupRowProps {
  readonly group: SwitcherGroup;
  readonly chosen: boolean;
  readonly wide: boolean;
  readonly onPress: () => void;
}

function GroupRow({ group, chosen, wide, onPress }: GroupRowProps) {
  const tokens = useTokens();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      accessibilityLabel={groupRowLabel(group)}
      onPress={onPress}
    >
      {({ pressed }) => {
        const look = groupRowStyles(tokens, { chosen, pressed, wide });
        return (
          <View style={look.row}>
            <View style={look.tile}>
              <Text style={look.initials}>{initialsOf(group.label)}</Text>
            </View>
            <View style={look.text}>
              <Text numberOfLines={1} style={look.label}>
                {group.label}
              </Text>
              {group.detail ? (
                <Text numberOfLines={1} style={look.detail}>
                  {group.detail}
                </Text>
              ) : null}
            </View>
            {group.status ? (
              <View style={look.status}>
                <Pill tone={group.status.tone ?? 'neutral'}>{group.status.label}</Pill>
              </View>
            ) : null}
            {chosen ? <Icon name="check" color={look.checkColor} /> : null}
          </View>
        );
      }}
    </Pressable>
  );
}

export function GroupSwitcher({
  label,
  title,
  closeLabel,
  groups,
  current,
  actions = [],
  onSelect,
  testID,
}: GroupSwitcherProps) {
  const tokens = useTokens();
  const wide = isWide(useWindowDimensions().width);
  const [open, setOpen] = useState(false);
  const choice = useRef<PageLink>(undefined);
  const name = currentName(groups, current, title);
  const styles = groupSwitcherStyles(tokens, wide);

  function choose(link: PageLink) {
    choice.current ??= link;
    setOpen(false);
  }

  function passOn() {
    const link = choice.current;
    choice.current = undefined;
    if (link !== undefined) {
      onSelect(link);
    }
  }

  return (
    <Sheet
      title={title}
      closeLabel={closeLabel}
      open={open}
      onOpenChange={setOpen}
      onClosed={passOn}
      trigger={
        <SwitcherButton
          label={label}
          name={name}
          styles={styles}
          testID={testID === undefined ? undefined : `${testID}-open`}
        />
      }
      footer={
        actions.length > 0
          ? actions.map((place) => (
              <View key={place.href} style={styles.action}>
                <Button
                  variant="outline"
                  tone="neutral"
                  startIcon={<Icon name={place.icon} />}
                  onPress={() => choose(place)}
                >
                  {place.label}
                </Button>
              </View>
            ))
          : undefined
      }
      {...(testID === undefined ? {} : { testID })}
    >
      <View style={styles.list}>
        {groups.map((group) => (
          <GroupRow
            key={group.href}
            group={group}
            chosen={group.href === current}
            wide={wide}
            onPress={() => choose(group)}
          />
        ))}
      </View>
    </Sheet>
  );
}
