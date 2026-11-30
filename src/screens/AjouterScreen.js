import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { COULEURS } from '../styles/couleurs';
import { CATEGORIES } from '../constants/categories';
import { creerTache } from '../services/api';

export default function AjouterScreen(){
    const [titre, setTitre] = useState('');
    const [categorieId, setCategorieId] = useState(CATEGORIES[0].id);
    const [envoi, setEnvoi] = useState(false);

    const ajouter = async () => {
        setEnvoi(true);
        try {
            await creerTache({ titre, categorie_id: categorieId });
            router.back();
        } catch {
            Alert.alert('Erreur', "Impossible d'ajouter la tâche.");
        }
        setEnvoi(false);
    };

    return(
        <View style={styles.ecran}>
            <Text style={styles.label}>Titre</Text>
            <TextInput style={styles.champ} value={titre} onChangeText={setTitre} placeholder="Nouvelle tâche" />

            <Text style={styles.label}>Catégorie</Text>
            <View style={styles.categories}>
                {CATEGORIES.map((categorie) => (
                    <Pressable
                        key={categorie.id}
                        style={[styles.puce, categorie.id === categorieId && styles.puceChoisie]}
                        onPress={() => setCategorieId(categorie.id)}
                    >
                        <Text style={styles.puceTexte}>{categorie.nom}</Text>
                    </Pressable>
                ))}
            </View>

            <Pressable style={[styles.bouton, (titre.trim() === '' || envoi) && styles.boutonDesactive]} onPress={ajouter} disabled={titre.trim() === '' || envoi}>
                {envoi ? <ActivityIndicator color={COULEURS.primaire} /> : <Text style={styles.boutonTexte}>Ajouter</Text>}
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond, padding: 16, gap: 8 },
  label:      { fontWeight: 'bold', color: COULEURS.title, marginTop: 8 },
  champ:      { backgroundColor: COULEURS.primaire, borderRadius: 10, borderWidth: 1, borderColor: COULEURS.bordure, padding: 12 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  puce:       { backgroundColor: COULEURS.primaire, borderRadius: 16, borderWidth: 1, borderColor: COULEURS.bordure, paddingHorizontal: 14, paddingVertical: 6 },
  puceChoisie:{ backgroundColor: COULEURS.accent, borderColor: COULEURS.accent },
  puceTexte:  { color: COULEURS.texte, fontWeight: '600' },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 16 },
  boutonDesactive: { opacity: 0.5 },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
});
