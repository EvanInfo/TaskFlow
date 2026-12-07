import { Alert } from 'react-native';
import * as Location from 'expo-location';
import { demanderPermissionPosition } from './permissions';

// "16 bis avenue du Maréchal Foch, 95440 Écouen"
function formaterAdresse(a) {
  if (!a) return null;
  const rue = [a.streetNumber, a.street].filter(Boolean).join(' ') || a.name;
  const ville = [a.postalCode, a.city].filter(Boolean).join(' ');
  return [rue, ville].filter(Boolean).join(', ') || null;
}

// Position actuelle + adresse (géocodage inverse).
// Renvoie null si la permission est refusée ou si le GPS ne répond pas.
export async function obtenirLieuActuel() {
  if (!(await demanderPermissionPosition())) return null;

  let position;
  try {
    position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  } catch {
    Alert.alert('Position indisponible', 'Vérifiez que la localisation est activée sur le téléphone.');
    return null;
  }
  const { latitude, longitude } = position.coords;

  // sans réseau le géocodage peut échouer : on garde quand même les coordonnées
  let a = null;
  try {
    [a] = await Location.reverseGeocodeAsync({ latitude, longitude });
  } catch {}

  return { latitude, longitude, adresse: formaterAdresse(a), ville: a?.city ?? null };
}
