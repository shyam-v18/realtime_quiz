import { getToken, clearSession } from './authService.js';

const BASE = import.meta.env.VITE_API_URL;

async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const token = getToken();
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...headers
        },
        body: body ? JSON.stringify(body) : undefined
    });

    let data = null;
    try { data = await res.json(); } catch { /* empty body */ }

    if (!res.ok) {
        if (res.status === 401) clearSession();
        throw Object.assign(
            new Error(data?.message || `Request failed (${res.status})`),
            { status: res.status }
        );
    }
    return data;
}

export const api = {
    get: (path) => request(path),
    post: (path, body) => request(path, { method: 'POST', body })
};