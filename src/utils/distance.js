const RAYON_TERRE = 6371000; // en mètres

const enRadians = (degres) => (degres * Math.PI) / 180;

// Formule de Haversine : distance "à vol d'oiseau" entre deux points GPS
export function distanceEnMetres(a, b) {
  const dLat = enRadians(b.latitude - a.latitude);
  const dLon = enRadians(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(enRadians(a.latitude)) * Math.cos(enRadians(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAYON_TERRE * Math.asin(Math.sqrt(h));
}

export function formaterDistance(metres) {
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}
