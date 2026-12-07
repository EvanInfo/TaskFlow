import { Stack } from 'expo-router';
import { COULEURS } from '../styles/couleurs';

// Pile affichée quand personne n'est connecté : Connexion, puis Inscription par-dessus.
// Utilisée par src/app/(auth)/_layout.tsx
export default function AuthNavigator() {
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: COULEURS.fond } }}>
      <Stack.Screen name="connexion" options={{ headerShown: false }} />
      <Stack.Screen name="inscription" options={{ title: 'Inscription', headerBackTitle: 'Retour' }} />
    </Stack>
  );
}
