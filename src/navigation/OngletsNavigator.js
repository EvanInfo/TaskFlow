import { Text } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { COULEURS } from '../styles/couleurs';

function IconeOnglet({ symbole, color }) {
  return <Text style={{ color, fontSize: 18 }}>{symbole}</Text>;
}

// Onglets du bas : Tâches et Profil. Utilisé par src/app/(app)/(onglets)/_layout.tsx
export default function OngletsNavigator() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: COULEURS.bouton, tabBarInactiveTintColor: COULEURS.discret }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tâches',
          headerShown: false, // l'accueil a déjà son propre en-tête (titre + bouton Ajouter)
          tabBarIcon: ({ color }) => <IconeOnglet symbole="☰" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <IconeOnglet symbole="👤" color={color} />,
        }}
      />
    </Tabs>
  );
}
