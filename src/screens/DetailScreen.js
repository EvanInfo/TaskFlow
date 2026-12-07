import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert, Image, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { COULEURS } from '../styles/couleurs';
import { getTache, modifierTache, envoyerPhoto, urlPhoto, messageErreur } from '../services/api';
import { obtenirLieuActuel } from '../services/lieu';
import { obtenirPhoto } from '../services/photo';
import { planifierRappel, annulerRappel } from '../services/notifications';
import { distanceEnMetres, formaterDistance } from '../utils/distance';
import { formaterEcheance } from '../utils/dates';

export default function DetailScreen(){
    const { id } = useLocalSearchParams();
    const [tache, setTache] = useState(null);
    const [etat, setEtat] = useState('chargement');
    const [erreur, setErreur] = useState(null);
    const [distance, setDistance] = useState(null);
    const [majLieu, setMajLieu] = useState(false);
    const [majStatut, setMajStatut] = useState(false);
    const [envoiPhoto, setEnvoiPhoto] = useState(false);
    const [infoPhoto, setInfoPhoto] = useState(null);

    const charger = useCallback(async () => {
        try {
            setTache(await getTache(id));
            setEtat('succes');
        } catch (e) {
            // 404 = la tâche a été supprimée (ou n'est pas à nous) : « Tâche introuvable » renvoyé par l'API
            setErreur(messageErreur(e, 'Impossible de charger la tâche.'));
            setEtat('erreur');
        }
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            charger();
        }, [charger])
    );

    const latitude = tache?.latitude == null ? null : Number(tache.latitude);
    const longitude = tache?.longitude == null ? null : Number(tache.longitude);

    // Distance entre le téléphone et le lieu de la tâche.
    // On ne redemande pas la permission ici : si elle n'a pas été donnée, on n'affiche juste pas la distance.
    useEffect(() => {
        if (latitude == null || longitude == null) return;
        let annule = false;

        (async () => {
            try {
                const { granted } = await Location.getForegroundPermissionsAsync();
                if (!granted) return;
                const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                if (!annule) setDistance(distanceEnMetres(position.coords, { latitude, longitude }));
            } catch {}
        })();

        return () => { annule = true; };
    }, [latitude, longitude]);

    const basculer = async () => {
        const terminee = !tache.terminee;
        setMajStatut(true);
        try {
            await modifierTache(tache.id, { terminee });
            setTache({ ...tache, terminee });
        } catch (e) {
            Alert.alert('Erreur', messageErreur(e, 'Impossible de modifier la tâche.'));
            return;
        } finally {
            setMajStatut(false);
        }
        // plus besoin de rappel pour une tâche terminée, et on le remet si elle repasse à faire
        try {
            if (terminee) await annulerRappel(tache.id);
            else await planifierRappel(tache);
        } catch {}
    };

    const utiliserPositionActuelle = async () => {
        setMajLieu(true);
        const lieu = await obtenirLieuActuel();
        if (lieu) {
            try {
                const { tache: maj } = await modifierTache(tache.id, {
                    latitude: lieu.latitude,
                    longitude: lieu.longitude,
                    adresse: lieu.adresse ?? '',
                });
                setTache(maj);
            } catch (e) {
                Alert.alert('Erreur', messageErreur(e, "Impossible d'enregistrer le lieu."));
            }
        }
        setMajLieu(false);
    };

    const ajouterPhoto = async (source) => {
        let photo;
        try {
            photo = await obtenirPhoto(source);
        } catch {
            Alert.alert('Photo', "Impossible d'obtenir la photo.");
            return;
        }
        if (!photo) return;

        setEnvoiPhoto(true);
        setInfoPhoto(null);
        try {
            const { photo_url, taille } = await envoyerPhoto(tache.id, photo);
            setTache((t) => ({ ...t, photo_url }));
            setInfoPhoto(`photo.jpg · ${photo.width}×${photo.height} · ${Math.round(taille / 1024)} Ko`);
        } catch (e) {
            Alert.alert('Erreur', messageErreur(e, "Impossible d'envoyer la photo."));
        }
        setEnvoiPhoto(false);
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
                <Text style={styles.titreErreur}>{erreur}</Text>
                <Pressable style={styles.bouton} onPress={() => { setEtat('chargement'); charger(); }}>
                    <Text style={styles.boutonTexte}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }

    const aUnLieu = latitude != null && longitude != null;

    return(
        <ScrollView style={styles.ecran} contentContainerStyle={styles.contenu}>
            <View style={styles.carte}>
                <Text style={styles.titre}>{tache.titre}</Text>
                <Text style={styles.message}>Catégorie : {tache.categorie || 'aucune'}</Text>
                <Text style={styles.message}>{tache.description || 'Aucune description.'}</Text>
                {tache.date_echeance && (
                    <Text style={styles.texte}>⏰ Échéance : {formaterEcheance(tache.date_echeance)}</Text>
                )}
                <Text style={{ color: tache.terminee ? COULEURS.succes : COULEURS.discret }}>
                    {tache.terminee ? '✓ Terminée' : '○ À faire'}
                </Text>
            </View>

            <View style={styles.carte}>
                <Text style={styles.sousTitre}>📍 Lieu</Text>
                {aUnLieu ? (
                    <>
                        <Text style={styles.texte}>{tache.adresse || 'Adresse inconnue'}</Text>
                        <Text style={styles.message}>
                            {latitude.toFixed(4)}, {longitude.toFixed(4)}
                            {distance != null ? ` · à ${formaterDistance(distance)} de vous` : ''}
                        </Text>
                    </>
                ) : (
                    <Text style={styles.message}>Aucun lieu associé à cette tâche.</Text>
                )}
            </View>
            <Pressable style={styles.boutonSecondaire} onPress={utiliserPositionActuelle} disabled={majLieu}>
                {majLieu
                    ? <ActivityIndicator color={COULEURS.texte} />
                    : <Text style={styles.boutonSecondaireTexte}>Utiliser ma position actuelle</Text>}
            </Pressable>

            <View style={styles.carte}>
                <Text style={styles.sousTitre}>📷 Photo</Text>
                {tache.photo_url ? (
                    <Image source={{ uri: urlPhoto(tache.photo_url) }} style={styles.photo} resizeMode="cover" />
                ) : (
                    <Text style={styles.message}>Pas encore de photo.</Text>
                )}
                {infoPhoto && <Text style={styles.message}>{infoPhoto}</Text>}
                <View style={styles.ligne}>
                    <Pressable style={[styles.bouton, styles.moitie]} onPress={() => ajouterPhoto('camera')} disabled={envoiPhoto}>
                        <Text style={styles.boutonTexte}>📷 Prendre</Text>
                    </Pressable>
                    <Pressable style={[styles.boutonSecondaire, styles.moitie]} onPress={() => ajouterPhoto('galerie')} disabled={envoiPhoto}>
                        <Text style={styles.boutonSecondaireTexte}>🖼 Galerie</Text>
                    </Pressable>
                </View>
                {envoiPhoto && <Text style={styles.message}>Envoi de la photo…</Text>}
                {!envoiPhoto && infoPhoto && <Text style={styles.succes}>✓ Photo envoyée au serveur</Text>}
            </View>

            <Pressable style={styles.bouton} onPress={basculer} disabled={majStatut}>
                {majStatut
                    ? <ActivityIndicator color={COULEURS.primaire} />
                    : <Text style={styles.boutonTexte}>{tache.terminee ? 'Remettre à faire' : 'Marquer comme terminée'}</Text>}
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond },
  contenu:    { padding: 16, gap: 16 },
  centre:     { alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16 },
  message:    { color: COULEURS.discret },
  texte:      { color: COULEURS.texte },
  succes:     { color: COULEURS.succes, fontSize: 12 },
  icone:      { fontSize: 36 },
  titreErreur:{ fontWeight: 'bold', color: COULEURS.erreur, textAlign: 'center' },
  carte:      { backgroundColor: COULEURS.primaire, borderRadius: 10, padding: 16, gap: 8 },
  titre:      { fontSize: 20, fontWeight: 'bold', color: COULEURS.titre },
  sousTitre:  { fontWeight: 'bold', color: COULEURS.titre },
  photo:      { width: '100%', aspectRatio: 4 / 3, borderRadius: 8, backgroundColor: COULEURS.bordure },
  ligne:      { flexDirection: 'row', gap: 8 },
  moitie:     { flex: 1 },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, padding: 14, alignItems: 'center' },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
  boutonSecondaire:      { backgroundColor: COULEURS.accent, borderRadius: 10, padding: 14, alignItems: 'center' },
  boutonSecondaireTexte: { color: COULEURS.texte, fontWeight: 'bold' },
});
