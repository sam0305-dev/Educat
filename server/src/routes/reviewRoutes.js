import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { listReviews, upsertReview } from '../controllers/reviewController.js';

const router = Router();

router.get('/:courseId', listReviews);
router.post('/:courseId', protect, upsertReview);

export default router;


