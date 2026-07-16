import express from 'express';
import { authenticateUser } from '../middleware/auth.middleware.js';
import { imageUpload } from '../middleware/upload.middleware.js';
import { uploadImage } from '../controllers/upload.controller.js';

const router = express.Router();

router.post('/image', authenticateUser, imageUpload.single('image'), uploadImage);

export default router;