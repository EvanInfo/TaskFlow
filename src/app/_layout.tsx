import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import ErrorBoundary from '@/components/ErrorBoundary';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { preparerNotifications } from '@/services/notifications';
import { COULEURS } from '@/styles/couleurs';

// Rôle du App.js du cours : (auth) = AuthNavigator s'il n'y a pas de token,
// (app) = AppNavigator s'il y en a un. Quand le token change, expo-router bascule tout seul.
function Navigation() {
  const { token, chargement } = useAuth();

  // tant qu'on ne sait pas si un token est enregistré, sinon on verrait
  // l'écran de connexion clignoter avant d'arriver sur les tâches
  if (chargement) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COULEURS.fond }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // redirectTo : page ouverte quand on tente d'accéder à un groupe qui n'est pas autorisé
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!token} redirectTo="/connexion">
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!token} redirectTo="/">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // sans canal, pas de rappel, mais l'application doit quand même démarrer
    preparerNotifications().catch(() => {});
  }, []);

  // ErrorBoundary autour de toute la navigation : une erreur dans un écran affiche
  // un message avec « Réessayer » au lieu de faire planter l'application
  return (
    <ErrorBoundary>
      <AuthProvider>
        {/* icônes de la barre d'état foncées, sinon invisibles sur notre fond clair quand le téléphone est en mode sombre */}
        <StatusBar style="dark" />
        <Navigation />
      </AuthProvider>
    </ErrorBoundary>
  );
}
