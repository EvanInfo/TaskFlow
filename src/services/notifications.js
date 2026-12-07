import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UNE_HEURE = 60 * 60 * 1000;

// clé AsyncStorage où on garde l'identifiant du rappel d'une tâche
const cleRappel = (tacheId) => `rappel-${tacheId}`;

// Afficher la notification même si l'appli est au premier plan
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Sur Android 8+ une notification doit appartenir à un canal
export async function preparerNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('rappels', {
      name: 'Rappels',
      importance: AndroidImportance.HIGH,
    });
  }
}

export async function demanderPermissionNotifications() {
  await preparerNotifications(); // Android 13 n'affiche la demande que s'il existe un canal
  const actuelle = await Notifications.getPermissionsAsync();
  if (actuelle.granted) return true;
  if (!actuelle.canAskAgain) return false;
  const reponse = await Notifications.requestPermissionsAsync();
  return reponse.granted;
}

export async function planifierRappel(tache) {
  if (!tache.date_echeance) return null;
  const rappel = new Date(new Date(tache.date_echeance).getTime() - UNE_HEURE);
  if (rappel <= new Date()) return null;

  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return null;

  await annulerRappel(tache.id); // pas deux rappels pour la même tâche

  const identifiant = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⏰ Rappel : ${tache.titre}`,
      body: tache.categorie ? `Échéance dans 1 heure · catégorie ${tache.categorie}` : 'Échéance dans 1 heure',
      data: { tacheId: tache.id },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: rappel, channelId: 'rappels' },
  });
  await AsyncStorage.setItem(cleRappel(tache.id), identifiant);
  return identifiant;
}

export async function annulerRappel(tacheId) {
  const identifiant = await AsyncStorage.getItem(cleRappel(tacheId));
  if (!identifiant) return;
  await Notifications.cancelScheduledNotificationAsync(identifiant);
  await AsyncStorage.removeItem(cleRappel(tacheId));
}

// À la déconnexion : la personne qui se connecte ensuite sur ce téléphone
// ne doit pas recevoir les rappels (avec les titres) des tâches de la précédente
export async function annulerTousLesRappels() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const cles = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(cles.filter((cle) => cle.startsWith('rappel-')));
}
