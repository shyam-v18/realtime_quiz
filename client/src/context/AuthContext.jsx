import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import {
    getToken, getStoredUser, saveSession, clearSession
} from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getStoredUser());
    const [token, setToken] = useState(getToken());

    const login = async (username, password, joinCode) => {
        const data = await api.post('/api/auth/login', { username, password, joinCode });
        saveSession(data.token, data.user);
        setToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const logout = () => {
        clearSession();
        setToken(null);
        setUser(null);
    };

    // Validate stored token on mount
    useEffect(() => {
        if (!token) return;
        let cancelled = false;
        (async () => {
            try {
                const data = await api.get('/api/auth/me');
                if (!cancelled) {
                    setUser(data.user);
                    saveSession(token, data.user);
                }
            } catch {
                if (!cancelled) logout();
            }
        })();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
}