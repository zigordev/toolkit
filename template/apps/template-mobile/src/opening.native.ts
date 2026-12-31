import { usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { isFront, isOpening } from './routes';
import { useSessionView } from './session-view.native';

void SplashScreen.preventAutoHideAsync();

export function useOpening(): 'fade' | 'none' {
  const path = usePathname();
  const opening = isOpening(useSessionView(), path);
  const front = !opening && isFront(path);
  const [greeted, setGreeted] = useState(false);

  useEffect(() => {
    if (!opening) {
      SplashScreen.hide();
    }
  }, [opening]);

  useEffect(() => {
    if (front) {
      setGreeted(true);
    }
  }, [front]);

  return greeted ? 'fade' : 'none';
}
