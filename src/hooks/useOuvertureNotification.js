import { useEffect } from 'react';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';

function ouvrirTache(reponse) {
  const tacheId = reponse?.notification.request.content.data?.tacheId;
  if (tacheId) {
    router.push(`/tache/${tacheId}`);
  }
}

// Toucher un rappel ouvre le détail de la tâche concernée
export function useOuvertureNotification() {
  useEffect(() => {
    // cas où l'appli était fermée et a été lancée par le toucher
    const derniere = Notifications.getLastNotificationResponse();
    if (derniere) {
      ouvrirTache(derniere);
      Notifications.clearLastNotificationResponse();
    }

    const abonnement = Notifications.addNotificationResponseReceivedListener(ouvrirTache);
    return () => abonnement.remove();
  }, []);
}
