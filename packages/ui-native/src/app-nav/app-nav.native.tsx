import { useContext, useEffect } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, BadgeAnchorContext } from '../badge/badge.native.tsx';
import { Icon } from '../icon/icon.native.tsx';
import {
  currentHref,
  type Place,
  placeLabel,
  shownBadge,
  tabListRole,
  tabRole,
} from '../places/places.ts';
import { useTokens } from '../theme.native.tsx';
import { BottomBarContext } from '../toast/toast.native.tsx';
import { appNavForm, appNavPlaceStyles, appNavStyles, barHeight } from './style.ts';

export interface AppNavProps {
  readonly label: string;
  readonly places: readonly Place[];
  readonly pathname: string;
  readonly rail?: boolean;
  readonly onSelect: (place: Place) => void;
  readonly onHeightChange?: ((height: number) => void) | undefined;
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
  const badge = shownBadge(place);
  return (
    <Pressable
      accessibilityRole={tabRole(Platform.OS)}
      accessibilityState={{ selected: current }}
      accessibilityLabel={placeLabel(place)}
      accessibilityLargeContentTitle={place.label}
      accessibilityShowsLargeContentViewer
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

export function AppNav({
  label,
  places,
  pathname,
  rail = true,
  onSelect,
  onHeightChange,
  testID,
}: AppNavProps) {
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const form = appNavForm(useWindowDimensions().width, rail);
  const report = useContext(BottomBarContext);

  useEffect(() => () => report(0), [report]);
  useEffect(() => {
    if (form !== 'bar') {
      report(0);
    }
  }, [form, report]);

  if (form === 'hidden') {
    return null;
  }
  const wide = form === 'rail';
  const styles = appNavStyles(tokens, { wide, insets });
  const current = currentHref(
    places.map((place) => place.href),
    pathname
  );
  const tabs = places.map((place) => (
    <PlaceTab
      key={place.href}
      place={place}
      current={place.href === current}
      style={styles.place}
      onSelect={onSelect}
    />
  ));
  return (
    <View
      accessibilityRole={tabListRole(Platform.OS)}
      accessibilityLabel={label}
      collapsable={false}
      style={styles.bar}
      onLayout={
        wide
          ? undefined
          : (event) => {
              const { height } = event.nativeEvent.layout;
              report(barHeight(height, insets));
              onHeightChange?.(height);
            }
      }
      {...(testID === undefined ? {} : { testID })}
    >
      {wide ? (
        <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.list}>
          {tabs}
        </ScrollView>
      ) : (
        <View style={styles.list}>{tabs}</View>
      )}
    </View>
  );
}
