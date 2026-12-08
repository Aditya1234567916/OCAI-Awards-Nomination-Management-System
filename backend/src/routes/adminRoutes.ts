import { Router } from 'express';
import {
  createAwardCategory,
  getAllNominations,
  getAllUsers,
  getDashboardStats,
  getUserById,
  updateAwardCategory,
  updateNominationStatus,
} from '../controllers/adminController';
import { protect, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createAwardSchema,
  updateAwardSchema,
  updateNominationStatusSchema,
} from '../utils/schemas';

const router = Router();

router.use(protect, requireRole('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/nominations', getAllNominations);
router.patch(
  '/nominations/:id/status',
  validateBody(updateNominationStatusSchema),
  updateNominationStatus
);
router.post('/awards', validateBody(createAwardSchema), createAwardCategory);
router.patch('/awards/:id', validateBody(updateAwardSchema), updateAwardCategory);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);

export default router;
