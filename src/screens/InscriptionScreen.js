import { useState } from 'react';
import { Text, TextInput, Pressable, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { COULEURS } from '../styles/couleurs';
import { useAuth } from '../context/AuthContext';
import { messageErreur } from '../services/api';

// mêmes règles que l'API (routes/auth.js) : on prévient l'utilisateur avant d'envoyer
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_MOT_DE_PASSE = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function InscriptionScreen(){
    const { inscription } = useAuth();
    const [nom, setNom] = useState('');
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [emailQuitte, setEmailQuitte] = useState(false);
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState(null);

    const emailValide = REGEX_EMAIL.test(email.trim());
    const motDePasseValide = REGEX_MOT_DE_PASSE.test(motDePasse);

    const creerCompte = async () => {
        setEnvoi(true);
        setErreur(null);
        try {
            await inscription(nom.trim(), email.trim(), motDePasse);
            // connecté directement : _layout bascule sur l'application
        } catch (e) {
            setErreur(messageErreur(e, 'Inscription impossible.'));
            setEnvoi(false);
        }
    };

    // gris tant que rien n'est tapé, rouge si la règle n'est pas respectée, vert sinon
    const couleurRegle = motDePasse === '' ? COULEURS.discret : motDePasseValide ? COULEURS.succes : COULEURS.erreur;
    const desactive = nom.trim() === '' || !emailValide || !motDePasseValide || envoi;

    return(
        <ScrollView style={styles.ecran} contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
            <TextInput
                style={styles.champ}
                value={nom}
                onChangeText={setNom}
                placeholder="Nom complet"
                autoComplete="name"
                textContentType="name"
            />

            <TextInput
                style={[styles.champ, emailQuitte && !emailValide && styles.champInvalide]}
                value={email}
                onChangeText={setEmail}
                onBlur={() => setEmailQuitte(true)}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
            />
            {emailQuitte && !emailValide && <Text style={styles.erreur}>Adresse email invalide</Text>}

            <TextInput
                style={styles.champ}
                value={motDePasse}
                onChangeText={setMotDePasse}
                placeholder="Mot de passe"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
            />
            <Text style={[styles.regle, { color: couleurRegle }]}>
                {motDePasseValide ? '✓ ' : ''}8 caractères minimum, dont une majuscule et un chiffre
            </Text>

            {erreur && <Text style={styles.erreur}>{erreur}</Text>}

            <Pressable style={[styles.bouton, desactive && styles.boutonDesactive]} onPress={creerCompte} disabled={desactive}>
                {envoi ? <ActivityIndicator color={COULEURS.primaire} /> : <Text style={styles.boutonTexte}>Créer mon compte</Text>}
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond },
  contenu:    { padding: 24, gap: 12 },
  champ:      { backgroundColor: COULEURS.primaire, borderRadius: 10, borderWidth: 1, borderColor: COULEURS.bordure, padding: 12, color: COULEURS.texte },
  champInvalide: { borderColor: COULEURS.erreur },
  regle:      { fontSize: 12, marginTop: -6 },
  erreur:     { color: COULEURS.erreur, fontSize: 12 },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  boutonDesactive: { opacity: 0.5 },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
});
