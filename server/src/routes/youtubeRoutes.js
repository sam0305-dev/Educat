import { Router } from 'express';
import { protect, requireRoles } from '../middleware/authMiddleware.js';
import { searchYouTube } from '../controllers/youtubeController.js';

const router = Router();

router.get('/search', protect, requireRoles('teacher', 'admin'), searchYouTube);

export default router;


