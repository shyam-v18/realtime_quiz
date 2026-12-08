import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Team from '../models/Team.js';
import env from '../config/env.js';
import { classifyRole } from '../utils/validators.js';

const VALID_ADMINS = ['admin1@admin', 'admin2@admin', 'admin3@admin'];

export async function seedAdmins() {
    for (const username of VALID_ADMINS) {
        const exists = await User.findOne({ username });
        if (!exists) {
            await User.create({ username, role: 'admin', status: 'approved' });
        }
    }
    console.log('✅ Admin accounts seeded');
}

export async function login(req, res, next) {
    try {
        const { username, password, joinCode } = req.body || {};
        if (!username) return res.status(400).json({ message: 'Username is required' });

        const role = classifyRole(username);
        if (!role) return res.status(400).json({ message: 'Invalid username format' });

        if (role === 'admin') {
            if (!VALID_ADMINS.includes(username)) {
                return res.status(403).json({ message: 'Only specific admin accounts are allowed' });
            }
            if (password !== env.ADMIN_PASSWORD) {
                return res.status(401).json({ message: 'Invalid admin credentials' });
            }
        }

        let user = await User.findOne({ username });
        if (!user) {
            user = await User.create({
                username,
                role,
                status: role === 'admin' ? 'approved' : 'pending'
            });
        }

        if (role === 'student') {
            if (!joinCode) return res.status(400).json({ message: 'Team Join Code is required' });

            const team = await Team.findOne({ joinCode: joinCode.toUpperCase() });
            if (!team) return res.status(404).json({ message: 'Invalid Team Join Code' });

            user.teamId = team._id;
            await user.save();
        }

        const token = jwt.sign(
            { sub: user.username, role: user.role, uid: user._id.toString(), teamId: user.teamId },
            env.JWT_SECRET,
            { expiresIn: env.JWT_EXPIRES_IN }
        );

        return res.json({
            token,
            user: {
                username: user.username,
                role: user.role,
                status: user.status,
                teamId: user.teamId
            }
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
            user: {
                username: user.username,
                role: user.role,
                status: user.status,
                teamId: user.teamId
            }
        });
    } catch (err) {
        next(err);
    }
}