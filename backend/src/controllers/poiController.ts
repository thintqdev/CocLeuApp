import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { PointOfInterest } from '../entities/PointOfInterest';
import { FloorPlane } from '../entities/FloorPlane';

const poiRepository = AppDataSource.getRepository(PointOfInterest);
const floorRepository = AppDataSource.getRepository(FloorPlane);

export const getPOIs = async (req: Request, res: Response) => {
    try {
        const { floorId } = req.query;
        
        const where = floorId ? { floor: { id: parseInt(floorId as string) } } : {};
        
        const pois = await poiRepository.find({
            where,
            relations: ['floor']
        });
        
        res.json(pois);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching POIs', error });
    }
};

export const createPOI = async (req: Request, res: Response) => {
    try {
        const { name, type, x, y, width, height, floorId } = req.body;
        
        const floor = await floorRepository.findOne({
            where: { id: floorId }
        });
        
        if (!floor) {
            return res.status(404).json({ message: 'Floor not found' });
        }
        
        const poi = poiRepository.create({
            name,
            type,
            x,
            y,
            width: width || 1,
            height: height || 1,
            floor
        });
        
        const savedPOI = await poiRepository.save(poi);
        res.status(201).json(savedPOI);
    } catch (error) {
        res.status(500).json({ message: 'Error creating POI', error });
    }
};

export const updatePOI = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, type, x, y, width, height } = req.body;
        
        const poi = await poiRepository.findOne({
            where: { id: parseInt(id as string) }
        });
        
        if (!poi) {
            return res.status(404).json({ message: 'POI not found' });
        }
        
        if (name !== undefined) poi.name = name;
        if (type !== undefined) poi.type = type;
        if (x !== undefined) poi.x = x;
        if (y !== undefined) poi.y = y;
        if (width !== undefined) poi.width = width;
        if (height !== undefined) poi.height = height;
        
        const updatedPOI = await poiRepository.save(poi);
        res.json(updatedPOI);
    } catch (error) {
        res.status(500).json({ message: 'Error updating POI', error });
    }
};

export const deletePOI = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const poi = await poiRepository.findOne({
            where: { id: parseInt(id as string) }
        });
        
        if (!poi) {
            return res.status(404).json({ message: 'POI not found' });
        }
        
        await poiRepository.remove(poi);
        res.json({ message: 'POI deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting POI', error });
    }
};
