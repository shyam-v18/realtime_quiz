import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import { ADMIN_ROOM } from './quizRoom.js';
import { registerAdminHandlers } from './adminHandlers.js';
import { registerStudentHandlers } from './studentHandlers.js';

export function initSocket(httpServer) {
    const io = new Server(httpServer, {
        cors: { origin: env.CLIENT_ORIGIN, credentials: true }
    });

    // ---- Handshake auth: same JWT as REST ----
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) return next(new Error('Missing auth token'));

            const payload = jwt.verify(token, env.JWT_SECRET);
            const user = await User.findById(payload.uid);
            if (!user) return next(new Error('User not found'));

            socket.data.user = {
                uid: user._id.toString(),
                username: user.username,
                role: user.role
            };
            next();
        } catch {
            next(new Error('Authentication failed'));
        }
    });

    io.on('connection', async (socket) => {
        const { role, uid, username } = socket.data.user;
        console.log(`[socket] connected: ${username} (${role}) — ${socket.id}`);

        // Every user gets their own per-user room (multi-tab safe)
        socket.join(`user:${uid}`);

        if (role === 'admin') {
            socket.join(ADMIN_ROOM);
            registerAdminHandlers(io, socket);
        } else if (role === 'student') {
            await registerStudentHandlers(io, socket);
        }

        socket.on('disconnect', async () => {
            console.log(`[socket] disconnected: ${username} — ${socket.id}`);

            if (role === 'student') {
                // Only mark offline when *no* socket for this user remains (multi-tab safe)
                const remaining = await io.in(`user:${uid}`).fetchSockets();
                if (remaining.length === 0) {
                    await User.findByIdAndUpdate(uid, { connected: false });
                    io.to(ADMIN_ROOM).emit('admin:student-updated', {
                        uid,
                        connected: false,
                        status: null // status unchanged, just reachability
                    });
                }
            }
        });
    });

    return io;
}