import { Router } from 'express';
import * as floorController from '../controllers/floorController';

const router = Router();

router.get('/', floorController.getFloors);
router.get('/:id', floorController.getFloorDetails);
router.post('/', floorController.createFloor);
router.put('/:id', floorController.updateFloor);
router.delete('/:id', floorController.deleteFloor);

export default router;
