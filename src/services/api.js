import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// clé sous laquelle le token JWT est rangé dans SecureStore (trousseau iOS / Keystore Android)
export const CLE_TOKEN = 'token';

// http://192.168.x.x:3000/api -> http://192.168.x.x:3000 (photos) et ws://192.168.x.x:3000 (temps réel)
const ORIGINE = (API_URL || '').replace(/\/api\/?$/, '');
export const URL_WS = ORIGINE.replace(/^http/, 'ws');

const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
});

// Ajoute le token à chaque requête : les écrans n'ont pas à s'en occuper
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(CLE_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Appelée quand l'API refuse un token qu'on a envoyé (expiré ou invalide). Branchée par AuthContext.
let surSessionExpiree = null;
export function definirSurSessionExpiree(fonction) {
  surSessionExpiree = fonction;
}

api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    // un 401 sur /connexion veut juste dire "mauvais mot de passe" : pas de token envoyé dans ce cas
    if (erreur.response?.status === 401 && erreur.config?.headers?.Authorization) {
      surSessionExpiree?.();
    }
    return Promise.reject(erreur);
  }
);

// message lisible à afficher à l'utilisateur à partir d'une erreur axios
export function messageErreur(erreur, parDefaut) {
  if (!erreur.response) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
  return erreur.response.data?.message || parDefaut;
}

export async function connexion(email, motDePasse) {
  const { data } = await api.post('/connexion', { email, mot_de_passe: motDePasse });
  return data;
}

export async function inscription(nom, email, motDePasse) {
  const { data } = await api.post('/inscription', { nom, email, mot_de_passe: motDePasse });
  return data;
}

export async function getProfil() {
  const { data } = await api.get('/profil');
  return data;
}

export function urlPhoto(photoUrl) {
  return photoUrl ? `${ORIGINE}${photoUrl}` : null;
}

export async function getTaches() {
  const { data } = await api.get('/taches');
  return data;
}

export async function getTache(id) {
  const { data } = await api.get(`/taches/${id}`);
  return data;
}


export async function creerTache(tache) {
  // plus d'utilisateur_id ici : l'API le déduit du token
  const { data } = await api.post('/taches', tache);
  return data;
}

export async function modifierTache(id, champs) {
  const { data } = await api.put(`/taches/${id}`, champs);
  return data;
}

export async function supprimerTache(id) {
  const { data } = await api.delete(`/taches/${id}`);
  return data;
}

export async function envoyerPhoto(tacheId, photo) {
  const donnees = new FormData();
  donnees.append('photo', { uri: photo.uri, name: 'photo.jpg', type: 'image/jpeg' });
  const { data } = await api.post(`/taches/${tacheId}/photo`, donnees, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000, // l'envoi d'une photo peut être plus long que le reste
  });
  return data;
}
