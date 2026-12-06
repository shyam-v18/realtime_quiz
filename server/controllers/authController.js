import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import env from '../config/env.js';
import { classifyRole } from '../utils/validators.js';

export async function login(req, res, next) {
    try {
        const { username, password } = req.body || {};
        if (!username || typeof username !== 'string') {
            return res.status(400).json({ message: 'Username is required' });
        }

        const role = classifyRole(username);
        if (!role) {
            return res.status(400).json({ message: 'Invalid username format' });
        }

        // ---------- Secure server-side role authentication ----------
        if (role === 'admin') {
            if (!password || password !== env.ADMIN_PASSWORD) {
                return res.status(401).json({ message: 'Invalid admin credentials' });
            }
        }

        // Upsert user
        let user = await User.findOne({ username: username.trim() });
        if (!user) {
            user = await User.create({
                username: username.trim(),
                role,
                status: role === 'admin' ? 'approved' : 'pending'
            });
        } else if (user.role !== role) {
            // Defensive: regex guards prevent this, but keep DB consistent
            user.role = role;
            await user.save();
        }

        // Admins are always approved; students keep their current status
        if (role === 'admin') {
            user.status = 'approved';
            await user.save();
        }

        const token = jwt.sign(
            { sub: user.username, role: user.role, uid: user._id.toString() },
            env.JWT_SECRET,
            { expiresIn: env.JWT_EXPIRES_IN }
        );

        return res.json({
            token,
            user: { username: user.username, role: user.role, status: user.status }
        });
    } catch (err) {
        next(err);
    }
}

export async function me(req, res, next) {
    try {
        const user = await User.findById(req.user.uid);
        if (!user) return res.status(401).json({ message: 'User not found' });
        return res.json({
            user: { username: user.username, role: user.role, status: user.status }
        });
    } catch (err) {
        next(err);
    }
}