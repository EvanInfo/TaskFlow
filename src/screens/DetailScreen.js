import { useCallback, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { COULEURS } from '../styles/couleurs';
import { getTache, modifierTache } from '../services/api';

export default function DetailScreen(){
    const { id } = useLocalSearchParams();
    const [tache, setTache] = useState(null);
    const [etat, setEtat] = useState('chargement');

    const charger = useCallback(async () => {
        try {
            setTache(await getTache(id));
            setEtat('succes');
        } catch {
            setEtat('erreur');
        }
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            charger();
        }, [charger])
    );

    const basculer = async () => {
        const terminee = !tache.terminee;
        try {
            await modifierTache(tache.id, { terminee });
            setTache({ ...tache, terminee });
        } catch {
            Alert.alert('Erreur', 'Impossible de modifier la tâche.');
        }
    };

    if (etat === 'chargement') {
        return (
            <View style={[styles.ecran, styles.centre]}>
                <ActivityIndicator size="large" />
                <Text style={styles.message}>Chargement de la tâche…</Text>
            </View>
        );
    }

    if (etat === 'erreur') {
        return (
            <View style={[styles.ecran, styles.centre]}>
                <Text style={styles.icone}>⚠</Text>
                <Text style={styles.titreErreur}>Impossible de joindre le serveur</Text>
                <Pressable style={styles.bouton} onPress={() => { setEtat('chargement'); charger(); }}>
                    <Text style={styles.boutonTexte}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }

    return(
        <View style={styles.ecran}>
            <View style={styles.carte}>
                <Text style={styles.titre}>{tache.titre}</Text>
                <Text style={styles.message}>Catégorie : {tache.categorie || 'aucune'}</Text>
                <Text style={styles.message}>{tache.description || 'Aucune description.'}</Text>
                <Text style={{ color: tache.terminee ? COULEURS.succes : COULEURS.muted }}>
                    {tache.terminee ? '✓ Terminée' : '○ À faire'}
                </Text>
            </View>

            <Pressable style={styles.bouton} onPress={basculer}>
                <Text style={styles.boutonTexte}>{tache.terminee ? 'Remettre à faire' : 'Marquer comme terminée'}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond, padding: 16, gap: 16 },
  centre:     { alignItems: 'center', justifyContent: 'center', gap: 8 },
  message:    { color: COULEURS.muted },
  icone:      { fontSize: 36 },
  titreErreur:{ fontWeight: 'bold', color: COULEURS.erreur },
  carte:      { backgroundColor: COULEURS.primaire, borderRadius: 10, padding: 16, gap: 8 },
  titre:      { fontSize: 20, fontWeight: 'bold', color: COULEURS.title },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, padding: 14, alignItems: 'center' },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
});
