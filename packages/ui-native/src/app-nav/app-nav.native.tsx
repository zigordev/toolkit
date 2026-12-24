import { useContext, useEffect } from 'react';
import { Platform, Pressable, Text, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, BadgeAnchorContext } from '../badge/badge.native.tsx';
import { showsBadge } from '../badge/style.ts';
import { Icon } from '../icon/icon.native.tsx';
import { currentHref, type Place, tabRole } from '../places/places.ts';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import { BottomBarContext } from '../toast/toast.native.tsx';
import { appNavPlaceStyles, appNavStyles, barHeight } from './style.ts';

export interface AppNavProps {
  readonly label: string;
  readonly places: readonly Place[];
  readonly pathname: string;
  readonly rail?: boolean;
  readonly onSelect: (place: Place) => void;
  readonly testID?: string;
}

interface PlaceTabProps {
  readonly place: Place;
  readonly current: boolean;
  readonly style: ViewStyle;
  readonly onSelect: (place: Place) => void;
}

function PlaceTab({ place, current, style, onSelect }: PlaceTabProps) {
  const tokens = useTokens();
  const badge = place.badge && showsBadge(place.badge.count) ? place.badge : undefined;
  return (
    <Pressable
      accessibilityRole={tabRole(Platform.OS)}
      accessibilityState={{ selected: current }}
      accessibilityLabel={badge ? `${place.label}, ${badge.label}` : place.label}
      onPress={() => onSelect(place)}
      style={style}
    >
      {({ pressed }) => {
        const look = appNavPlaceStyles(tokens, { current, pressed });
        return (
          <>
            <View style={look.indicator}>
              <Icon name={place.icon} size="lg" color={look.iconColor} />
              {badge ? (
                <BadgeAnchorContext value="place">
                  <Badge count={badge.count} />
                </BadgeAnchorContext>
              ) : null}
            </View>
            <Text numberOfLines={1} style={look.label}>
              {place.label}
            </Text>
          </>
        );
      }}
    </Pressable>
  );
}

export function AppNav({ label, places, pathname, rail = true, onSelect, testID }: AppNavProps) {
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const wide = isWide(useWindowDimensions().width);
  const report = useContext(BottomBarContext);

  useEffect(() => () => report(0), [report]);
  useEffect(() => {
    if (wide) {
      report(0);
    }
  }, [wide, report]);

  if (wide && !rail) {
    return null;
  }
  const styles = appNavStyles(tokens, { wide, insets });
  const current = currentHref(
    places.map((place) => place.href),
    pathname
  );
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      collapsable={false}
      style={styles.bar}
      onLayout={
        wide ? undefined : (event) => report(barHeight(event.nativeEvent.layout.height, insets))
      }
      {...(testID === undefined ? {} : { testID })}
    >
      {places.map((place) => (
        <PlaceTab
          key={place.href}
          place={place}
          current={place.href === current}
          style={styles.place}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}
