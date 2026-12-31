import {
  AppPicture,
  Avatar,
  Brand,
  Button,
  Card,
  Icon,
  Pill,
  StartFrame,
} from '@zigordev/ui-native';
import { View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { Part } from './gallery';

const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };

function Picture() {
  return (
    <AppPicture
      label="Kini on a phone: two of your matches, with your picks"
      start="Kini"
      end={<Avatar name="Ana Ruiz" size="sm" />}
      title="Round 31"
    >
      <Card label="Today, 21:00" title="Spain – Italy" end={<Pill>2–1</Pill>} />
      <Card label="Tomorrow, 20:45" title="Portugal – Chile" end={<Pill>1–1</Pill>} />
      <Card label="Saturday, 18:00" title="France – Brazil" end={<Pill>0–2</Pill>} />
    </AppPicture>
  );
}

function StartFrames() {
  return (
    <SafeAreaInsetsContext value={noInsets}>
      <View style={{ height: 560 }}>
        <StartFrame
          logo={<Brand logo={<Icon name="trophy" />} name="Kini" />}
          media={<Picture />}
          title="A football pool for your friends"
          description="Pick the scores together, and see who knows best."
          actions={
            <>
              <Button size="lg">Create an account</Button>
              <Button size="lg" variant="outline" tone="neutral">
                Sign in
              </Button>
            </>
          }
        />
      </View>
    </SafeAreaInsetsContext>
  );
}

export const startFrame: Part = { name: 'StartFrame', Sample: StartFrames };
