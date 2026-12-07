import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {
    CLE_TOKEN,
    connexion as appelConnexion,
    inscription as appelInscription,
    definirSurSessionExpiree,
} from '../services/api';
import { annulerTousLesRappels } from '../services/notifications';

const AuthContext = createContext({
    token: null,
    chargement: true,
    connexion: async (email, motDePasse) => {},
    inscription: async (nom, email, motDePasse) => {},
    deconnexion: async () => {},
});

export function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [chargement, setChargement] = useState(true); // tant qu'on n'a pas lu SecureStore
    const tokenRef = useRef(null);

    useEffect(() => {
        tokenRef.current = token;
    }, [token]);

    // au lancement : un token déjà enregistré = l'utilisateur reste connecté
    useEffect(() => {
        SecureStore.getItemAsync(CLE_TOKEN)
            .then((enregistre) => setToken(enregistre))
            .catch(() => setToken(null))
            .finally(() => setChargement(false));
    }, []);

    const ouvrirSession = useCallback(async (nouveauToken) => {
        await SecureStore.setItemAsync(CLE_TOKEN, nouveauToken);
        setToken(nouveauToken);
    }, []);

    const connexion = useCallback(async (email, motDePasse) => {
        const { token: recu } = await appelConnexion(email, motDePasse);
        await ouvrirSession(recu);
    }, [ouvrirSession]);

    // l'API renvoie directement un token à l'inscription : pas besoin de se reconnecter
    const inscription = useCallback(async (nom, email, motDePasse) => {
        const { token: recu } = await appelInscription(nom, email, motDePasse);
        await ouvrirSession(recu);
    }, [ouvrirSession]);

    const deconnexion = useCallback(async () => {
        // même si SecureStore échoue, on sort l'utilisateur de l'application
        await SecureStore.deleteItemAsync(CLE_TOKEN).catch(() => {});
        setToken(null);
        annulerTousLesRappels().catch(() => {});
    }, []);

    // token expiré ou refusé par l'API : retour à l'écran de connexion
    useEffect(() => {
        definirSurSessionExpiree(() => {
            if (!tokenRef.current) return; // plusieurs requêtes refusées en même temps : une seule alerte
            tokenRef.current = null;
            Alert.alert('Session expirée', 'Veuillez vous reconnecter.');
            deconnexion();
        });
        return () => definirSurSessionExpiree(null);
    }, [deconnexion]);

    const valeur = useMemo(
        () => ({ token, chargement, connexion, inscription, deconnexion }),
        [token, chargement, connexion, inscription, deconnexion]
    );

    return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
