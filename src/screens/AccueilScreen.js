import { useCallback, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable, Alert, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import TacheCard from '../components/TacheCard';
import { COULEURS } from '../styles/couleurs';
import { getTaches, supprimerTache } from '../services/api';

export default function AccueilScreen(){
    const [taches, setTaches] = useState([]);
    const [etat, setEtat] = useState('chargement');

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

    const reessayer = () => {
        setEtat('chargement');
        charger();
    };

    const supprimer = async (id) => {
        try {
            await supprimerTache(id);
            charger();
        } catch {
            Alert.alert('Erreur', 'Impossible de supprimer la tâche.');
        }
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
                            onSupprimer={() => supprimer(item.id)}
                        />
                    )}
                />
            )}
        </View>

    );
}

const styles = StyleSheet.create({
  ecran:     { flex: 1, backgroundColor: COULEURS.fond, paddingTop: 50 },
  entete:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  titre:     { fontSize: 20, fontWeight: 'bold', color: COULEURS.title },
  sousTitre: { color: COULEURS.muted },
  liste:     { paddingHorizontal: 16, gap: 12, paddingBottom: 20 },
  centre:    { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  message:   { color: COULEURS.muted },
  icone:     { fontSize: 36 },
  titreErreur: { fontWeight: 'bold', color: COULEURS.erreur },
  bouton:    { backgroundColor: COULEURS.bouton, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 },
  boutonTexte: { color: COULEURS.primaire, fontWeight: 'bold' },
});
