import { Router } from 'express';
import { protect, requireRoles } from '../middleware/authMiddleware.js';
import { upsertQuiz, getQuiz, submitQuiz, myCertificate } from '../controllers/quizController.js';

const router = Router();

router.get('/:courseId', protect, getQuiz);
router.post('/:courseId', protect, requireRoles('teacher', 'admin'), upsertQuiz);
router.post('/:courseId/submit', protect, submitQuiz);
router.get('/:courseId/certificate', protect, myCertificate);

export default router;


