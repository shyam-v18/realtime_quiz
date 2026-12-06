import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export function authMiddleware(req, res, next) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Missing or invalid token' });
    }
    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        // Trust ONLY the verified token contents
        req.user = { uid: payload.uid, username: payload.sub, role: payload.role };
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}