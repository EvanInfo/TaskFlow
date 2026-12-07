import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// http://192.168.x.x:3000/api -> http://192.168.x.x:3000 (photos) et ws://192.168.x.x:3000 (temps réel)
const ORIGINE = (API_URL || '').replace(/\/api\/?$/, '');
export const URL_WS = ORIGINE.replace(/^http/, 'ws');

const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
});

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
  const { data } = await api.post('/taches', { ...tache, utilisateur_id: 1 });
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
