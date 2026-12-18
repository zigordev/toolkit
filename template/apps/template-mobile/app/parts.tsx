import { Redirect, useLocalSearchParams } from 'expo-router';
import { modeOf, partsScreenOn } from '../src/parts/gallery';
import { PartsScreen } from '../src/parts/parts-screen.native';

export default function Parts() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  if (!partsScreenOn()) {
    return <Redirect href="/" />;
  }
  return <PartsScreen mode={modeOf(mode)} />;
}
