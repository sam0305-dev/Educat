import { Router } from 'express';
import { protect, requireRoles } from '../middleware/authMiddleware.js';
import { adminOverview, teacherOverview, studentOverview } from '../controllers/dashboardController.js';

const router = Router();

router.get('/admin', protect, requireRoles('admin'), adminOverview);
router.get('/teacher', protect, requireRoles('teacher', 'admin'), teacherOverview);
router.get('/student', protect, requireRoles('student', 'teacher', 'admin'), studentOverview);

export default router;


