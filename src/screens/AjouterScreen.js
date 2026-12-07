import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert, Platform, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { COULEURS } from '../styles/couleurs';
import { CATEGORIES } from '../constants/categories';
import { creerTache, envoyerPhoto, messageErreur } from '../services/api';
import { obtenirLieuActuel } from '../services/lieu';
import { obtenirPhoto } from '../services/photo';
import { demanderPermissionNotifications, planifierRappel } from '../services/notifications';
import { formaterEcheance } from '../utils/dates';

const UNE_HEURE = 60 * 60 * 1000;

export default function AjouterScreen(){
    const [titre, setTitre] = useState('');
    const [categorieId, setCategorieId] = useState(CATEGORIES[0].id);
    const [lieu, setLieu] = useState(null);
    const [rechercheLieu, setRechercheLieu] = useState(false);
    const [echeance, setEcheance] = useState(null);
    const [pickerIos, setPickerIos] = useState(false);
    const [rappel, setRappel] = useState(null); // 'ok', 'refuse' ou 'trop-proche'
    const [photo, setPhoto] = useState(null);
    const [envoi, setEnvoi] = useState(false);

    async function utiliserPositionActuelle() {
        setRechercheLieu(true);
        const position = await obtenirLieuActuel();
        if (position) setLieu(position);
        setRechercheLieu(false);
    }

    // la permission des notifications est demandée quand on choisit une échéance, pas avant
    async function validerEcheance(date) {
        setEcheance(date);
        if (date.getTime() - UNE_HEURE <= Date.now()) {
            setRappel('trop-proche');
            return;
        }
        setRappel((await demanderPermissionNotifications()) ? 'ok' : 'refuse');
    }

    function choisirEcheance() {
        const depart = echeance ?? new Date(Date.now() + 2 * UNE_HEURE);

        if (Platform.OS === 'android') {
            // Android n'a pas de mode "date + heure" : on enchaîne les deux fenêtres
            DateTimePickerAndroid.open({
                value: depart,
                mode: 'date',
                minimumDate: new Date(),
                onChange: (evenement, jour) => {
                    if (evenement.type !== 'set' || !jour) return;
                    DateTimePickerAndroid.open({
                        value: jour,
                        mode: 'time',
                        is24Hour: true,
                        onChange: (ev, date) => {
                            if (ev.type === 'set' && date) validerEcheance(date);
                        },
                    });
                },
            });
        } else {
            if (!echeance) setEcheance(depart);
            setPickerIos(true);
        }
    }

    function choisirPhoto() {
        const prendre = async (source) => {
            try {
                const resultat = await obtenirPhoto(source);
                if (resultat) setPhoto(resultat);
            } catch {
                Alert.alert('Photo', "Impossible d'obtenir la photo.");
            }
        };
        Alert.alert('Photo', 'Joindre une photo à la tâche', [
            { text: 'Appareil photo', onPress: () => prendre('camera') },
            { text: 'Galerie', onPress: () => prendre('galerie') },
            { text: 'Annuler', style: 'cancel' },
        ]);
    }

    const ajouter = async () => {
        setEnvoi(true);
        let tache;
        try {
            tache = await creerTache({
                titre: titre.trim(),
                categorie_id: categorieId,
                latitude: lieu?.latitude,
                longitude: lieu?.longitude,
                adresse: lieu?.adresse,
                date_echeance: echeance?.toISOString(),
            });
        } catch (e) {
            Alert.alert('Erreur', messageErreur(e, "Impossible d'ajouter la tâche."));
            setEnvoi(false);
            return;
        }

        // la tâche existe déjà en base : si la suite échoue on ne bloque pas l'utilisateur
        if (echeance) {
            try {
                await planifierRappel(tache);
            } catch {}
        }
        if (photo) {
            try {
                await envoyerPhoto(tache.id, photo);
            } catch {
                Alert.alert('Photo', "La tâche a été créée mais la photo n'a pas pu être envoyée.");
            }
        }
        router.back();
    };

    const infos = [];
    if (lieu) infos.push(`✓ Lieu : ${lieu.ville || lieu.adresse || 'position enregistrée'}`);
    if (rappel === 'ok') infos.push('✓ Rappel programmé 1 h avant');
    if (rappel === 'refuse') infos.push('⚠ Notifications refusées : pas de rappel');
    if (rappel === 'trop-proche') infos.push('⚠ Échéance trop proche pour un rappel');
    if (photo) infos.push('✓ Photo jointe');

    const desactive = titre.trim() === '' || envoi;

    return(
        <ScrollView style={styles.ecran} contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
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

            <Text style={styles.label}>Échéance</Text>
            <Pressable style={styles.champ} onPress={choisirEcheance}>
                <Text style={echeance ? styles.texte : styles.placeholder}>
                    📅 {echeance ? `Échéance : ${formaterEcheance(echeance)}` : 'Choisir une date et une heure'}
                </Text>
            </Pressable>
            {pickerIos && (
                <View style={styles.pickerIos}>
                    <DateTimePicker
                        value={echeance}
                        mode="datetime"
                        display="spinner"
                        minimumDate={new Date()}
                        locale="fr-FR"
                        onChange={(ev, date) => date && setEcheance(date)}
                    />
                    <Pressable style={styles.boutonSecondaire} onPress={() => { setPickerIos(false); validerEcheance(echeance); }}>
                        <Text style={styles.boutonSecondaireTexte}>Valider</Text>
                    </Pressable>
                </View>
            )}

            <View style={styles.ligne}>
                <Pressable style={[styles.boutonSecondaire, styles.moitie]} onPress={utiliserPositionActuelle} disabled={rechercheLieu}>
                    {rechercheLieu
                        ? <ActivityIndicator color={COULEURS.texte} />
                        : <Text style={styles.boutonSecondaireTexte}>📍 Lieu actuel</Text>}
                </Pressable>
                <Pressable style={[styles.boutonSecondaire, styles.moitie]} onPress={choisirPhoto}>
                    <Text style={styles.boutonSecondaireTexte}>📷 Photo</Text>
                </Pressable>
            </View>

            <View style={styles.infos}>
                {infos.map((info) => (
                    <Text key={info} style={[styles.info, info.startsWith('⚠') && styles.alerte]}>{info}</Text>
                ))}
            </View>

            <Pressable style={[styles.bouton, desactive && styles.boutonDesactive]} onPress={ajouter} disabled={desactive}>
                {envoi ? <ActivityIndicator color={COULEURS.primaire} /> : <Text style={styles.boutonTexte}>Ajouter la tâche</Text>}
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond },
  contenu:    { padding: 16, gap: 8 },
  label:      { fontWeight: 'bold', color: COULEURS.titre, marginTop: 8 },
  champ:      { backgroundColor: COULEURS.primaire, borderRadius: 10, borderWidth: 1, borderColor: COULEURS.bordure, padding: 12 },
  texte:      { color: COULEURS.texte },
  placeholder:{ color: COULEURS.discret },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  puce:       { backgroundColor: COULEURS.primaire, borderRadius: 16, borderWidth: 1, borderColor: COULEURS.bordure, paddingHorizontal: 14, paddingVertical: 6 },
  puceChoisie:{ backgroundColor: COULEURS.accent, borderColor: COULEURS.accent },
  puceTexte:  { color: COULEURS.texte, fontWeight: '600' },
  pickerIos:  { backgroundColor: COULEURS.primaire, borderRadius: 10, padding: 8, gap: 8 },
  ligne:      { flexDirection: 'row', gap: 8, marginTop: 8 },
  moitie:     { flex: 1 },
  boutonSecondaire:      { backgroundColor: COULEURS.accent, borderRadius: 10, padding: 12, alignItems: 'center' },
  boutonSecondaireTexte: { color: COULEURS.texte, fontWeight: 'bold' },
  infos:      { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10 },
  info:       { color: COULEURS.succes, fontSize: 12 },
  alerte:     { color: COULEURS.erreur },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 16 },
  boutonDesactive: { opacity: 0.5 },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
});
