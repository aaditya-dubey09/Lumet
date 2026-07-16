import express from 'express';
import { registerUser, loginUser, refreshAccessToken, logoutUser, getCurrentUser, savePushToken, getPublicProfile, updateProfilePreferences, deleteAccount } from '../controllers/user.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticateUser } from '../middleware/auth.middleware.js';
import { registerSchema, loginSchema, refreshTokenSchema, pushTokenSchema, profilePreferencesSchema } from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', validate(registerSchema), registerUser);
router.post('/login', validate(loginSchema), loginUser);
router.post('/refresh-token', validate(refreshTokenSchema), refreshAccessToken);
router.post('/logout', validate(refreshTokenSchema), logoutUser);
router.get('/me', authenticateUser, getCurrentUser);
router.post('/push-token', authenticateUser, validate(pushTokenSchema), savePushToken);
router.get('/profile/:username', authenticateUser, getPublicProfile);
router.patch('/me/preferences', authenticateUser, validate(profilePreferencesSchema), updateProfilePreferences);
router.delete('/me', authenticateUser, deleteAccount);

export default router;
