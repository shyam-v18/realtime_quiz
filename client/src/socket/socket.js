import { io } from 'socket.io-client';
import { getToken } from '../services/authService.js';

const URL = import.meta.env.VITE_SOCKET_URL;

let socket = null;

export function getSocket() {
    if (!socket) {
        const token = getToken();
        if (!token) return null;
        socket = io(URL, {
            auth: { token },
            autoConnect: false,
            transports: ['websocket', 'polling']
        });
    }
    return socket;
}

export function connectSocket() {
    const s = getSocket();
    if (s && !s.connected) s.connect();
    return s;
}

/** Called on logout — destroys the instance so the next login uses a new token. */
export function destroySocket() {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
}