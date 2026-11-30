import axios from 'axios';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 8000,
});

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
