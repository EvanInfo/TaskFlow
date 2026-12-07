import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable, Alert, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import TacheCard from '../components/TacheCard';
import { COULEURS } from '../styles/couleurs';
import { getTaches, supprimerTache, messageErreur } from '../services/api';
import { annulerRappel } from '../services/notifications';
import { useSecousse } from '../hooks/useSecousse';
import { useTempsReel } from '../hooks/useTempsReel';

export default function AccueilScreen(){
    const [taches, setTaches] = useState([]);
    const [etat, setEtat] = useState('chargement');
    const [bandeau, setBandeau] = useState(null);
    const minuteurBandeau = useRef(null);
    const tachesRef = useRef(taches);

    useEffect(() => {
        tachesRef.current = taches;
    }, [taches]);

    const charger = useCallback(async () => {
        try {
            setTaches(await getTaches());
            setEtat('succes');
        } catch {
            setEtat('erreur');
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            charger();
        }, [charger])
    );

    // petit bandeau en haut de la liste qui disparaît au bout de 2 s
    const afficherBandeau = useCallback((texte) => {
        setBandeau(texte);
        clearTimeout(minuteurBandeau.current);
        minuteurBandeau.current = setTimeout(() => setBandeau(null), 2000);
    }, []);

    useEffect(() => () => clearTimeout(minuteurBandeau.current), []);

    // --- Secouer pour rafraîchir ---
    const rafraichir = useCallback(async () => {
        await charger();
        afficherBandeau('↻ Secousse détectée : liste rafraîchie');
    }, [charger, afficherBandeau]);

    useSecousse(rafraichir);

    // --- Temps réel ---
    const appliquerEvenement = useCallback((ev) => {
        if (!ev?.tache) return;
        const avant = tachesRef.current.find((t) => t.id === ev.tache.id);

        setTaches((prev) => {
            switch (ev.type) {
                case 'tache_creee':
                    // déjà là si c'est ce téléphone qui l'a créée et que la liste a été rechargée
                    return prev.some((t) => t.id === ev.tache.id) ? prev : [...prev, ev.tache];
                case 'tache_modifiee':
                    return prev.map((t) => (t.id === ev.tache.id ? { ...t, ...ev.tache } : t));
                case 'tache_supprimee':
                    return prev.filter((t) => t.id !== ev.tache.id);
                default:
                    return prev;
            }
        });

        if (ev.type === 'tache_creee' && !avant) {
            afficherBandeau(`« ${ev.tache.titre} » ajoutée`);
        } else if (ev.type === 'tache_modifiee' && avant) {
            const changementStatut = Boolean(avant.terminee) !== Boolean(ev.tache.terminee);
            const action = !changementStatut ? 'mise à jour' : ev.tache.terminee ? 'terminée' : 'remise à faire';
            afficherBandeau(`« ${ev.tache.titre} » ${action}`);
        } else if (ev.type === 'tache_supprimee' && avant) {
            afficherBandeau(`« ${avant.titre} » supprimée`);
        }

        // la tâche a pu être terminée ou supprimée depuis un autre appareil : on coupe le rappel
        if (ev.type === 'tache_supprimee' || (ev.type === 'tache_modifiee' && ev.tache.terminee)) {
            annulerRappel(ev.tache.id).catch(() => {});
        }
    }, [afficherBandeau]);

    // charger est rappelé après une reconnexion : des événements ont pu être manqués pendant la coupure
    const connecte = useTempsReel(appliquerEvenement, charger);

    const reessayer = () => {
        setEtat('chargement');
        charger();
    };

    const supprimer = async (tache) => {
        try {
            await supprimerTache(tache.id);
        } catch (e) {
            Alert.alert('Erreur', messageErreur(e, 'Impossible de supprimer la tâche.'));
            return;
        }
        setTaches((prev) => prev.filter((t) => t.id !== tache.id));
        afficherBandeau(`« ${tache.titre} » supprimée`);
        annulerRappel(tache.id).catch(() => {});
    };

    // une suppression ne peut pas être annulée : on demande confirmation avant
    const confirmerSuppression = (tache) => {
        Alert.alert(
            'Supprimer la tâche ?',
            `« ${tache.titre} » sera définitivement supprimée.`,
            [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Supprimer', style: 'destructive', onPress: () => supprimer(tache) },
            ]
        );
    };

    return(
        <View style={styles.ecran}>
            <View style={styles.entete}>
                <View>
                    <Text style={styles.titre}>TaskFlow</Text>
                    <Text style={styles.sousTitre}>Vos tâches du moment</Text>
                </View>
                <Pressable style={styles.bouton} onPress={() => router.push('/ajouter')}>
                    <Text style={styles.boutonTexte}>+ Ajouter</Text>
                </Pressable>
            </View>

            <Text style={[styles.statut, connecte ? styles.statutOk : styles.statutKo]}>
                {connecte ? '● Temps réel connecté' : '○ Temps réel déconnecté, reconnexion…'}
            </Text>

            {bandeau && <Text style={styles.bandeau}>{bandeau}</Text>}

            {etat === 'chargement' && (
                <View style={styles.centre}>
                    <ActivityIndicator size="large" />
                    <Text style={styles.message}>Chargement des tâches…</Text>
                </View>
            )}

            {etat === 'erreur' && (
                <View style={styles.centre}>
                    <Text style={styles.icone}>⚠</Text>
                    <Text style={styles.titreErreur}>Impossible de joindre le serveur</Text>
                    <Text style={styles.message}>{"Vérifiez votre connexion et l'adresse de l'API."}</Text>
                    <Pressable style={styles.bouton} onPress={reessayer}>
                        <Text style={styles.boutonTexte}>Réessayer</Text>
                    </Pressable>
                </View>
            )}

            {etat === 'succes' && (
                <FlatList
                    data={taches}
                    keyExtractor={(tache) => String(tache.id)}
                    contentContainerStyle={styles.liste}
                    renderItem={({ item }) => (
                        <TacheCard
                            titre={item.titre}
                            categorie={item.categorie}
                            terminee={Boolean(item.terminee)}
                            onPress={() => router.push(`/tache/${item.id}`)}
                            onSupprimer={() => confirmerSuppression(item)}
                        />
                    )}
                    ListEmptyComponent={
                        <View style={styles.centre}>
                            <Text style={styles.icone}>📝</Text>
                            <Text style={styles.titreVide}>Aucune tâche pour le moment</Text>
                            <Text style={styles.message}>Touchez « + Ajouter » pour créer votre première tâche.</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
  ecran:     { flex: 1, backgroundColor: COULEURS.fond, paddingTop: 50 },
  entete:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  titre:     { fontSize: 20, fontWeight: 'bold', color: COULEURS.titre },
  sousTitre: { color: COULEURS.discret },
  statut:    { textAlign: 'center', fontSize: 12, paddingVertical: 4 },
  statutOk:  { backgroundColor: '#E3F5E8', color: COULEURS.succes },
  statutKo:  { backgroundColor: COULEURS.bordure, color: COULEURS.discret },
  bandeau:   { backgroundColor: COULEURS.bouton, color: COULEURS.primaire, textAlign: 'center', padding: 8, marginHorizontal: 16, marginTop: 8, borderRadius: 8, overflow: 'hidden' },
  liste:     { flexGrow: 1, paddingHorizontal: 16, paddingTop: 12, gap: 12, paddingBottom: 20 },
  centre:    { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16 },
  message:   { color: COULEURS.discret, textAlign: 'center' },
  icone:     { fontSize: 36 },
  titreErreur: { fontWeight: 'bold', color: COULEURS.erreur },
  titreVide: { fontWeight: 'bold', color: COULEURS.titre },
  bouton:    { backgroundColor: COULEURS.bouton, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 },
  boutonTexte: { color: COULEURS.primaire, fontWeight: 'bold' },
});
