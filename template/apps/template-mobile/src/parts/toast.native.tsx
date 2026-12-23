import { ToastProvider, useToast } from '@zigordev/ui-native';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { Part } from './gallery';

const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const anHour = 60 * 60 * 1000;

function ThreeToasts() {
  const toasts = useToast();
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) {
      return;
    }
    shown.current = true;
    toasts.show({
      message: 'Note deleted',
      action: { label: 'Undo', icon: 'undo-2', onPress: () => undefined },
      timeout: anHour,
    });
    toasts.show({
      message: 'Saved',
      description: 'Your note is safe.',
      tone: 'success',
      timeout: anHour,
    });
    toasts.show({
      message: 'Not sent',
      description: 'Check the connection and try again.',
      tone: 'danger',
      timeout: anHour,
    });
  }, [toasts]);
  return null;
}

function Toasts() {
  return (
    <SafeAreaInsetsContext value={noInsets}>
      <View style={{ height: 264 }}>
        <ToastProvider closeLabel="Close">
          <ThreeToasts />
        </ToastProvider>
      </View>
    </SafeAreaInsetsContext>
  );
}

export const toast: Part = { name: 'Toast', Sample: Toasts };
