const TOKEN_KEY = 'quiz.token';
const USER_KEY = 'quiz.user';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
};

export function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}