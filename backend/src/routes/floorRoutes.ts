import express from 'express';
import { getFloors, getFloorDetails, createFloor, updateFloor, deleteFloor } from '../controllers/floorController';

const router = express.Router();

router.get('/', getFloors);
router.get('/:id', getFloorDetails);
router.post('/', createFloor);
router.put('/:id', updateFloor);
router.delete('/:id', deleteFloor);

export default router;
