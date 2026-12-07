import { useCallback, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { COULEURS } from '../styles/couleurs';
import { useAuth } from '../context/AuthContext';
import { getProfil } from '../services/api';

// "Léa Martin" -> "LM"
function initiales(nom) {
    return nom
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((mot) => mot[0].toUpperCase())
        .join('');
}

export default function ProfilScreen(){
    const { deconnexion } = useAuth();
    const [profil, setProfil] = useState(null);
    const [etat, setEtat] = useState('chargement');

    const charger = useCallback(async () => {
        try {
            setProfil(await getProfil());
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

    return(
        <View style={styles.ecran}>
            {etat === 'chargement' && (
                <View style={styles.bloc}>
                    <ActivityIndicator size="large" />
                    <Text style={styles.message}>Chargement du profil…</Text>
                </View>
            )}

            {etat === 'erreur' && (
                <View style={styles.bloc}>
                    <Text style={styles.titreErreur}>Impossible de charger le profil</Text>
                    <Pressable style={styles.boutonSecondaire} onPress={() => { setEtat('chargement'); charger(); }}>
                        <Text style={styles.boutonSecondaireTexte}>Réessayer</Text>
                    </Pressable>
                </View>
            )}

            {etat === 'succes' && (
                <View style={styles.bloc}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarTexte}>{initiales(profil.nom)}</Text>
                    </View>
                    <Text style={styles.nom}>{profil.nom}</Text>
                    <Text style={styles.message}>{profil.email}</Text>
                </View>
            )}

            {/* toujours visible, même si le profil n'a pas pu être chargé */}
            <Pressable style={styles.boutonDeconnexion} onPress={deconnexion}>
                <Text style={styles.boutonTexte}>Se déconnecter</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond, padding: 16, gap: 24 },
  bloc:       { alignItems: 'center', gap: 6, marginTop: 24 },
  avatar:     { width: 80, height: 80, borderRadius: 40, backgroundColor: COULEURS.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  avatarTexte:{ fontSize: 28, fontWeight: 'bold', color: COULEURS.bouton },
  nom:        { fontSize: 18, fontWeight: 'bold', color: COULEURS.titre },
  message:    { color: COULEURS.discret },
  titreErreur:{ fontWeight: 'bold', color: COULEURS.erreur },
  boutonDeconnexion: { backgroundColor: COULEURS.erreur, borderRadius: 10, padding: 14, alignItems: 'center' },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
  boutonSecondaire:      { backgroundColor: COULEURS.accent, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10 },
  boutonSecondaireTexte: { color: COULEURS.texte, fontWeight: 'bold' },
});
