// Test de la formule de Haversine utilisée dans DetailScreen
// node --no-warnings scripts/distance.mjs
import { distanceEnMetres, formaterDistance } from '../src/utils/distance.js';

const moi = { latitude: 49.0650, longitude: 2.3335 }; // position du téléphone (exemple)
const lieuTache = { latitude: 49.0712, longitude: 2.3361 }; // Écouen
const parisCentre = { latitude: 48.8566, longitude: 2.3522 };

const versTache = distanceEnMetres(moi, lieuTache);

console.log('Moi -> lieu de la tâche :', formaterDistance(versTache));
console.log('Moi -> Paris centre     :', formaterDistance(distanceEnMetres(moi, parisCentre)));
console.log('Dans le rayon de 1 km ? :', versTache <= 1000);
