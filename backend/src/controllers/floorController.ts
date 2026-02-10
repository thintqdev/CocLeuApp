import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { FloorPlane } from '../entities/FloorPlane';

const floorRepository = AppDataSource.getRepository(FloorPlane);

export const getFloors = async (req: Request, res: Response) => {
    try {
        const floors = await floorRepository.find({
            relations: ['stalls', 'pois']
        });
        res.json(floors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching floors', error });
    }
};

export const getFloorDetails = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const floor = await floorRepository.findOne({
            where: { id: parseInt(id as string) },
            relations: ['stalls', 'pois']
        });
        
        if (!floor) {
            return res.status(404).json({ message: 'Floor not found' });
        }
        
        res.json(floor);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching floor details', error });
    }
};

export const createFloor = async (req: Request, res: Response) => {
    try {
        const { name, width, height } = req.body;
        
        const floor = floorRepository.create({
            name,
            width: width || 100,
            height: height || 100
        });
        
        const savedFloor = await floorRepository.save(floor);
        res.status(201).json(savedFloor);
    } catch (error) {
        res.status(500).json({ message: 'Error creating floor', error });
    }
};

export const updateFloor = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, width, height } = req.body;
        
        const floor = await floorRepository.findOne({
            where: { id: parseInt(id as string) }
        });
        
        if (!floor) {
            return res.status(404).json({ message: 'Floor not found' });
        }
        
        floor.name = name || floor.name;
        floor.width = width || floor.width;
        floor.height = height || floor.height;
        
        const updatedFloor = await floorRepository.save(floor);
        res.json(updatedFloor);
    } catch (error) {
        res.status(500).json({ message: 'Error updating floor', error });
    }
};

export const deleteFloor = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const floor = await floorRepository.findOne({
            where: { id: parseInt(id as string) }
        });
        
        if (!floor) {
            return res.status(404).json({ message: 'Floor not found' });
        }
        
        await floorRepository.remove(floor);
        res.json({ message: 'Floor deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting floor', error });
    }
};
