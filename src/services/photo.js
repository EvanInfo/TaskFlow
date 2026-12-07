import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { demanderPermissionCamera } from './permissions';

const LARGEUR_MAX = 1280;

const OPTIONS = {
  mediaTypes: ['images'],
  quality: 0.7,
};

// Réduit la photo à 1280 px de large max et la ré-enregistre en JPEG compressé
async function compresser(image) {
  const contexte = ImageManipulator.manipulate(image.uri);
  if (image.width > LARGEUR_MAX) {
    contexte.resize({ width: LARGEUR_MAX });
  }
  const rendu = await contexte.renderAsync();
  const photo = await rendu.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  contexte.release();
  rendu.release();
  return photo;
}

// source : 'camera' ou 'galerie'. Renvoie { uri, width, height } ou null si annulé / refusé.
export async function obtenirPhoto(source) {
  let resultat;
  if (source === 'camera') {
    if (!(await demanderPermissionCamera())) return null;
    resultat = await ImagePicker.launchCameraAsync(OPTIONS);
  } else {
    resultat = await ImagePicker.launchImageLibraryAsync(OPTIONS);
  }

  if (resultat.canceled) return null;
  return compresser(resultat.assets[0]);
}
