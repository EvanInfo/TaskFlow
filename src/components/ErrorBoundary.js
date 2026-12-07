import { Component } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COULEURS } from '../styles/couleurs';

// Attrape les erreurs de rendu des écrans qu'il entoure : au lieu d'un écran blanc
// (ou d'une fermeture de l'appli en production), on affiche un message et un bouton pour réessayer.
// Forcément une classe : React n'a pas d'équivalent en hook pour getDerivedStateFromError.
export default class ErrorBoundary extends Component {
    state = { erreur: null };

    static getDerivedStateFromError(erreur) {
        return { erreur };
    }

    reessayer = () => {
        this.setState({ erreur: null });
    };

    render() {
        if (!this.state.erreur) {
            return this.props.children;
        }

        return (
            <View style={styles.ecran}>
                <Text style={styles.icone}>⚠</Text>
                <Text style={styles.titre}>{"Oups, quelque chose s'est mal passé"}</Text>
                <Text style={styles.message}>
                    {"L'écran n'a pas pu s'afficher. Réessayez, et si le problème continue, relancez l'application."}
                </Text>
                <Pressable style={styles.bouton} onPress={this.reessayer}>
                    <Text style={styles.boutonTexte}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }
}

const styles = StyleSheet.create({
  ecran:      { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: COULEURS.fond },
  icone:      { fontSize: 40 },
  titre:      { fontSize: 18, fontWeight: 'bold', color: COULEURS.erreur, textAlign: 'center' },
  message:    { color: COULEURS.discret, textAlign: 'center' },
  bouton:     { backgroundColor: COULEURS.bouton, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12, marginTop: 8 },
  boutonTexte:{ color: COULEURS.primaire, fontWeight: 'bold' },
});
