import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { COULEURS } from '../styles/couleurs';
import { useAuth } from '../context/AuthContext';
import { messageErreur } from '../services/api';

export default function ConnexionScreen(){
    const { connexion } = useAuth();
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState(null);

    const seConnecter = async () => {
        setEnvoi(true);
        setErreur(null);
        try {
            await connexion(email.trim(), motDePasse);
            // pas de router.push ici : le token change et _layout affiche l'application tout seul
        } catch (e) {
            setErreur(messageErreur(e, 'Connexion impossible.'));
            setEnvoi(false);
        }
    };

    const desactive = email.trim() === '' || motDePasse === '' || envoi;

    return(
        <KeyboardAvoidingView style={styles.ecran} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.contenu}>
                <Text style={styles.titre}>TaskFlow</Text>
                <Text style={styles.sousTitre}>Connectez-vous pour retrouver vos tâches</Text>

                <TextInput
                    style={styles.champ}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                />
                <TextInput
                    style={styles.champ}
                    value={motDePasse}
                    onChangeText={setMotDePasse}
                    placeholder="Mot de passe"
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="current-password"
                    textContentType="password"
                    onSubmitEditing={() => !desactive && seConnecter()}
                />

                {erreur && <Text style={styles.erreur}>{erreur}</Text>}

                <Pressable style={[styles.bouton, desactive && styles.boutonDesactive]} onPress={seConnecter} disabled={desactive}>
                    {envoi ? <ActivityIndicator color={COULEURS.primaire} /> : <Text style={styles.boutonTexte}>Se connecter</Text>}
                </Pressable>

                <Pressable onPress={() => router.push('/inscription')}>
                    <Text style={styles.lien}>
                        Pas encore de compte ? <Text style={styles.lienFort}>{"S'inscrire"}</Text>
                    </Text>
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, backgroundColor: COULEURS.fond },
  contenu:    { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  titre:      { fontSize: 28, fontWeight: 'bold', color: COULEURS.bouton, textAlign: 'center' },
  sousTitre:  { color: COULEURS.discret, textAlign: 'center', marginBottom: 12 },
  champ:      { backgroundColor: COULEURS.primaire, borderRadius: 10, borderWidth: 1, borderColor: COULEURS.bordure, padding: 12, color: COULEURS.texte },
  erreur:     { color: COULEURS.erreur, textAlign: 'center' },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, padding: 14, alignItems: 'center' },
  boutonDesactive: { opacity: 0.5 },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
  lien:       { color: COULEURS.texte, textAlign: 'center', marginTop: 4 },
  lienFort:   { fontWeight: 'bold' },
});
