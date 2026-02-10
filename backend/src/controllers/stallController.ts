import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Stall } from '../entities/Stall';
import { FloorPlane } from '../entities/FloorPlane';

const stallRepository = AppDataSource.getRepository(Stall);
const floorRepository = AppDataSource.getRepository(FloorPlane);

export const getStalls = async (req: Request, res: Response) => {
    try {
        const { floorId } = req.query;
        
        const where = floorId ? { floor: { id: parseInt(floorId as string) } } : {};
        
        const stalls = await stallRepository.find({
            where,
            relations: ['floor']
        });
        
        res.json(stalls);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stalls', error });
    }
};

export const getStallDetails = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const stall = await stallRepository.findOne({
            where: { id: id as string },
            relations: ['floor']
        });
        
        if (!stall) {
            return res.status(404).json({ message: 'Stall not found' });
        }
        
        res.json(stall);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stall details', error });
    }
};

export const createStall = async (req: Request, res: Response) => {
    try {
        const { code, name, description, ownerName, x, y, width, height, status, floorId } = req.body;
        
        const floor = await floorRepository.findOne({
            where: { id: floorId }
        });
        
        if (!floor) {
            return res.status(404).json({ message: 'Floor not found' });
        }
        
        const stall = stallRepository.create({
            code,
            name,
            description,
            ownerName,
            x,
            y,
            width: width || 4,
            height: height || 4,
            status,
            floor
        });
        
        const savedStall = await stallRepository.save(stall);
        res.status(201).json(savedStall);
    } catch (error) {
        res.status(500).json({ message: 'Error creating stall', error });
    }
};

export const updateStall = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { code, name, description, ownerName, x, y, width, height, status } = req.body;
        
        const stall = await stallRepository.findOne({
            where: { id: id as string }
        });
        
        if (!stall) {
            return res.status(404).json({ message: 'Stall not found' });
        }
        
        if (code !== undefined) stall.code = code;
        if (name !== undefined) stall.name = name;
        if (description !== undefined) stall.description = description;
        if (ownerName !== undefined) stall.ownerName = ownerName;
        if (x !== undefined) stall.x = x;
        if (y !== undefined) stall.y = y;
        if (width !== undefined) stall.width = width;
        if (height !== undefined) stall.height = height;
        if (status !== undefined) stall.status = status;
        
        const updatedStall = await stallRepository.save(stall);
        res.json(updatedStall);
    } catch (error) {
        res.status(500).json({ message: 'Error updating stall', error });
    }
};

export const deleteStall = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        const stall = await stallRepository.findOne({
            where: { id: id as string }
        });
        
        if (!stall) {
            return res.status(404).json({ message: 'Stall not found' });
        }
        
        await stallRepository.remove(stall);
        res.json({ message: 'Stall deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting stall', error });
    }
};
