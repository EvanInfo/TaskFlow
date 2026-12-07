import { useEffect, useRef, useState } from 'react';
import { URL_WS } from '../services/api';
import { useAuth } from '../context/AuthContext';

const DELAI_MAX = 30000;

// Se connecte au WebSocket de l'API et appelle onEvenement à chaque message.
// onConnexion est appelé quand la connexion revient après une coupure. Renvoie true quand la connexion est ouverte.
export function useTempsReel(onEvenement, onConnexion) {
  const { token } = useAuth();
  const [connecte, setConnecte] = useState(false);
  const callback = useRef(onEvenement);
  const callbackConnexion = useRef(onConnexion);

  useEffect(() => {
    callback.current = onEvenement;
    callbackConnexion.current = onConnexion;
  }, [onEvenement, onConnexion]);

  useEffect(() => {
    if (!URL_WS || !token) return;

    let ws = null;
    let tentative = 0;
    let minuteur = null;
    let actif = true;

    function connecter() {
      // le serveur refuse la connexion sans token valide, et n'envoie que les événements de nos tâches
      ws = new WebSocket(`${URL_WS}?token=${encodeURIComponent(token)}`);

      ws.onopen = () => {
        // pas à la première connexion (la liste vient d'être chargée), seulement après une coupure
        if (tentative > 0) callbackConnexion.current?.();
        tentative = 0;
        setConnecte(true);
      };

      ws.onmessage = (e) => {
        let evenement;
        try {
          evenement = JSON.parse(e.data);
        } catch {
          return;
        }
        callback.current(evenement);
      };

      ws.onclose = () => {
        setConnecte(false);
        if (!actif) return;
        // reconnexion progressive : 1 s, 2 s, 4 s, 8 s... jusqu'à 30 s
        const delai = Math.min(1000 * 2 ** tentative, DELAI_MAX);
        tentative++;
        minuteur = setTimeout(connecter, delai);
      };
    }

    connecter();

    return () => {
      actif = false;
      clearTimeout(minuteur);
      ws?.close();
    };
  }, [token]);

  return connecte;
}
