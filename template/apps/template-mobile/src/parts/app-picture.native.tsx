import { AppPicture, Avatar, Card, Pill, Tile, Tiles, useTokens } from '@zigordev/ui-native';
import { View } from 'react-native';
import type { Part } from './gallery';

function AppPictures() {
  const tokens = useTokens();
  return (
    <View
      style={{
        alignItems: 'center',
        height: 420,
        paddingTop: tokens['space-6'],
        overflow: 'hidden',
        backgroundColor: tokens['color-accent-soft'],
      }}
    >
      <AppPicture
        label="Kini on a phone: three of your matches, with your picks"
        start="Kini"
        end={<Avatar name="Ana Ruiz" size="sm" />}
        title="Round 31"
      >
        <Tiles layout="row">
          <Tile label="Points" value="117" />
          <Tile label="Place" value="3rd" />
          <Tile label="Picks" value="11 of 15" />
        </Tiles>
        <Card label="Today, 21:00" title="Spain – Italy" end={<Pill>2–1</Pill>} />
        <Card label="Tomorrow, 20:45" title="Portugal – Chile" end={<Pill>1–1</Pill>} />
        <Card
          label="Saturday, 18:00"
          title="France – Brazil"
          end={<Pill tone="neutral">No pick</Pill>}
        />
        <Card label="Sunday, 18:00" title="Norway – Ghana" end={<Pill>3–0</Pill>} />
      </AppPicture>
    </View>
  );
}

export const appPicture: Part = { name: 'AppPicture', Sample: AppPictures };
