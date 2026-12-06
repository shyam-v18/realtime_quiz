import { Router } from 'express';
import { login, me } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.post('/login', login);
router.get('/me', authMiddleware, me);

// Quick smoke test for admin-only access (used to verify middleware works)
router.get('/admin-ping', authMiddleware, requireRole('admin'), (_req, res) => {
    res.json({ ok: true, message: 'Admin access verified' });
});

export default router;