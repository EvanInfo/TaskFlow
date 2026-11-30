import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="ajouter" options={{ title: 'Nouvelle tâche' }} />
      <Stack.Screen name="tache/[id]" options={{ title: 'Détail' }} />
    </Stack>
  );
}
