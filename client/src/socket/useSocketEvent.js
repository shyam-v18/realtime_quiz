import { useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext.jsx';

/**
 * Stable event listener hook — handler can be inline without re-registering.
 */
export function useSocketEvent(event, handler) {
    const { socket } = useSocket();
    const ref = useRef(handler);

    useEffect(() => {
        ref.current = handler;
    }, [handler]);

    useEffect(() => {
        if (!socket) return;
        const fn = (...args) => ref.current?.(...args);
        socket.on(event, fn);
        return () => socket.off(event, fn);
    }, [socket, event]);
}