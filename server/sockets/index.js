import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import { registerAdminHandlers } from './adminHandlers.js';
import { registerStudentHandlers } from './studentHandlers.js';

export function initSocket(httpServer) {
    const io = new Server(httpServer, { cors: { origin: env.CLIENT_ORIGIN, credentials: true } });

    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) return next(new Error('Missing auth token'));
            const payload = jwt.verify(token, env.JWT_SECRET);
            const user = await User.findById(payload.uid).lean();
            if (!user) return next(new Error('User not found'));

            socket.data.user = { uid: user._id.toString(), username: user.username, role: user.role, teamId: user.teamId };
            next();
        } catch { next(new Error('Authentication failed')); }
    });

    io.on('connection', async (socket) => {
        const { role, uid, teamId } = socket.data.user;

        // CRITICAL: Put every user in their own private room
        socket.join(`user:${uid}`);

        if (role === 'admin') {
            socket.join(`admin:${uid}`);
            registerAdminHandlers(io, socket);
        } else if (role === 'student' && teamId) {
            socket.join(`team:${teamId}`);
            await registerStudentHandlers(io, socket);
        }
        // ... rest of the disconnect logic ...
        socket.on('disconnect', async () => {
            if (role === 'student') {
                const remaining = await io.in(`user:${uid}`).fetchSockets();
                if (remaining.length === 0) await User.findByIdAndUpdate(uid, { connected: false });
            }
        });
    });

    return io;
}