import { Router } from 'express';
import * as zoneController from '../controllers/zoneController';

const router = Router();

router.get('/', zoneController.getZonesByFloor);
router.get('/:id', zoneController.getZoneDetails);
router.post('/', zoneController.createZone);
router.put('/batch', zoneController.batchUpdateZones); // New bulk update
router.put('/:id', zoneController.updateZone);
router.delete('/:id', zoneController.deleteZone);

export default router;
