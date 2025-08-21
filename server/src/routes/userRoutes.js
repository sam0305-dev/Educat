import { Router } from 'express';
import { protect, requireRoles } from '../middleware/authMiddleware.js';
import { getProfile, updateProfile, adminListUsers, adminUpdateUser, adminDeleteUser } from '../controllers/userController.js';

const router = Router();

router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);

router.get('/', protect, requireRoles('admin'), adminListUsers);
router.put('/:id', protect, requireRoles('admin'), adminUpdateUser);
router.delete('/:id', protect, requireRoles('admin'), adminDeleteUser);

export default router;


