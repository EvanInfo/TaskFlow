const deuxChiffres = (n) => String(n).padStart(2, '0');

// 06/11/2026 · 10:00
export function formaterEcheance(valeur) {
  const d = new Date(valeur);
  const jour = `${deuxChiffres(d.getDate())}/${deuxChiffres(d.getMonth() + 1)}/${d.getFullYear()}`;
  return `${jour} · ${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;
}
