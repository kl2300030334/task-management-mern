import express from 'express';
import { register, login, me } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { validateBody, requireEmail, requirePasswordLength } from '../middleware/validate.js';

const router = express.Router();

router.post('/register', requireEmail, requirePasswordLength, validateBody, register);
router.post('/login', requireEmail, requirePasswordLength, validateBody, login);
router.get('/me', protect, me);

export default router;