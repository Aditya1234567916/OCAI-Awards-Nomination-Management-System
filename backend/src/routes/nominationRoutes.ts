import { Router } from 'express';
import { createNomination, getMyNominations } from '../controllers/nominationController';
import { protect } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createNominationSchema } from '../utils/schemas';

const router = Router();

router.use(protect);
router.post('/', validateBody(createNominationSchema), createNomination);
router.get('/me', getMyNominations);

export default router;
