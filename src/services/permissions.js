import { Alert, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

// Si l'utilisateur a refusé "définitivement", le système ne réaffiche plus la demande :
// on explique pourquoi et on propose d'ouvrir les réglages.
function expliquerRefus(titre, message, canAskAgain) {
  if (canAskAgain) {
    Alert.alert(titre, message);
    return;
  }
  Alert.alert(titre, `${message}\nVous pouvez l'activer dans les réglages du téléphone.`, [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Ouvrir les réglages', onPress: () => Linking.openSettings() },
  ]);
}

async function demander(lirePermission, demanderPermission, titre, message) {
  const actuelle = await lirePermission();
  if (actuelle.granted) return true;

  const reponse = actuelle.canAskAgain ? await demanderPermission() : actuelle;
  if (reponse.granted) return true;

  expliquerRefus(titre, message, reponse.canAskAgain);
  return false;
}

export function demanderPermissionPosition() {
  return demander(
    Location.getForegroundPermissionsAsync,
    Location.requestForegroundPermissionsAsync,
    'Position refusée',
    "Sans la position, la tâche est créée sans lieu. Le reste de l'application fonctionne normalement."
  );
}

export function demanderPermissionCamera() {
  return demander(
    ImagePicker.getCameraPermissionsAsync,
    ImagePicker.requestCameraPermissionsAsync,
    'Caméra refusée',
    'Impossible de prendre une photo sans accès à la caméra. Vous pouvez toujours choisir une photo dans la galerie.'
  );
}

// Pas de fonction pour la galerie : launchImageLibraryAsync passe par le sélecteur
// du système, qui ne demande pas d'autorisation.
