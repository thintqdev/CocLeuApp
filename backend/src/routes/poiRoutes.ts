import { Router } from 'express';
import * as poiController from '../controllers/poiController';

const router = Router();

router.get('/', poiController.getPOIs);
router.post('/', poiController.createPOI);
router.put('/:id', poiController.updatePOI);
router.delete('/:id', poiController.deletePOI);

export default router;
