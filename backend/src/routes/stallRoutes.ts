import { Router } from 'express';
import * as stallController from '../controllers/stallController';

const router = Router();

router.get('/', stallController.getStalls);
router.get('/:id', stallController.getStallDetails);
router.post('/', stallController.createStall);
router.put('/:id', stallController.updateStall);
router.delete('/:id', stallController.deleteStall);

export default router;
