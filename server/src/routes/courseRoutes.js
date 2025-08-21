import { Router } from 'express';
import { protect, requireRoles } from '../middleware/authMiddleware.js';
import { createCourse, listCourses, getCourse, updateCourse, deleteCourse, addContent, removeContent, enroll, viewContent, myEnrollments, teacherStats } from '../controllers/courseController.js';

const router = Router();

// Public list/search
router.get('/', listCourses);

// Me-scoped endpoints must come before dynamic :id
router.get('/me/enrollments/list', protect, myEnrollments);
router.get('/me/stats', protect, requireRoles('teacher', 'admin'), teacherStats);

// Course by id
router.get('/:id', getCourse);

// Auth required actions
router.post('/:id/enroll', protect, enroll);
router.post('/:id/view/:contentId', protect, viewContent);

// Teacher/Admin actions
router.post('/', protect, requireRoles('teacher', 'admin'), createCourse);
router.put('/:id', protect, requireRoles('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, requireRoles('teacher', 'admin'), deleteCourse);
router.post('/:id/contents', protect, requireRoles('teacher', 'admin'), addContent);
router.delete('/:id/contents/:contentId', protect, requireRoles('teacher', 'admin'), removeContent);

export default router;


