import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { preparerNotifications } from '@/services/notifications';
import { useOuvertureNotification } from '@/hooks/useOuvertureNotification';

export default function RootLayout() {
  useOuvertureNotification();

  useEffect(() => {
    preparerNotifications();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="ajouter" options={{ title: 'Nouvelle tâche' }} />
      <Stack.Screen name="tache/[id]" options={{ title: 'Détail' }} />
    </Stack>
  );
}
