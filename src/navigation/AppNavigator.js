import { Stack } from 'expo-router';
import { useOuvertureNotification } from '../hooks/useOuvertureNotification';

// Pile affichée une fois connecté : les onglets (Tâches / Profil), avec Ajouter et Détail par-dessus.
// Utilisée par src/app/(app)/_layout.tsx
export default function AppNavigator() {
  // ici et plus dans _layout : toucher un rappel n'ouvre la tâche que si quelqu'un est connecté
  useOuvertureNotification();

  return (
    <Stack>
      <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
      <Stack.Screen name="ajouter" options={{ title: 'Nouvelle tâche' }} />
      <Stack.Screen name="tache/[id]" options={{ title: 'Détail' }} />
    </Stack>
  );
}
