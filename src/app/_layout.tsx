import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { preparerNotifications } from '@/services/notifications';

// l'écran de démarrage reste affiché tant qu'on ne sait pas si un token est enregistré,
// sinon on verrait l'écran de connexion clignoter avant d'arriver sur les tâches
SplashScreen.preventAutoHideAsync();

// Rôle du App.js du cours : (auth) = AuthNavigator s'il n'y a pas de token,
// (app) = AppNavigator s'il y en a un. Quand le token change, expo-router bascule tout seul.
function Navigation() {
  const { token, chargement } = useAuth();

  useEffect(() => {
    if (!chargement) SplashScreen.hideAsync();
  }, [chargement]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    preparerNotifications();
  }, []);

  return (
    <AuthProvider>
      <Navigation />
    </AuthProvider>
  );
}
