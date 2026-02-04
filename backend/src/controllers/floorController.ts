import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getFloors = async (req: Request, res: Response) => {
  try {
    const floors = await prisma.floor.findMany({
      include: {
        _count: {
          select: { zones: true }
        }
      }
    });
    res.json(floors);
  } catch (error) {
    console.error('getFloors error:', error);
    res.status(500).json({ error: 'Failed to fetch floors' });
  }
};

export const getFloorDetails = async (req: Request, res: Response) => {
  const id = req.params.id;
  try {
    const floor = await prisma.floor.findUnique({
      where: { id: parseInt(id as string) },
      include: {
        zones: {
          include: {
            _count: {
              select: { units: true }
            }
          }
        }
      }
    });
    if (!floor) return res.status(404).json({ error: 'Floor not found' });
    res.json(floor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch floor details' });
  }
};

export const createFloor = async (req: Request, res: Response) => {
  const { name, description, totalArea, width, length } = req.body;
  try {
    const area = totalArea ? parseFloat(totalArea) : null;
    const w = width ? parseFloat(width) : null;
    const l = length ? parseFloat(length) : null;
    
    const floor = await prisma.floor.create({
      data: {
        name,
        description,
        width: w,
        length: l,
        totalArea: area || (w && l ? w * l : null)
      }
    });
    res.status(201).json(floor);
  } catch (error) {
    console.error('createFloor error:', error);
    res.status(500).json({ error: 'Failed to create floor' });
  }
};

export const updateFloor = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description, totalArea, width, length } = req.body;
  try {
    const w = width ? parseFloat(width) : null;
    const l = length ? parseFloat(length) : null;
    const area = totalArea ? parseFloat(totalArea) : null;

    const floor = await prisma.floor.update({
      where: { id: parseInt(id as string) },
      data: {
        name,
        description,
        width: w,
        length: l,
        totalArea: area || (w && l ? w * l : null)
      }
    });
    res.json(floor);
  } catch (error) {
    console.error('updateFloor error:', error);
    res.status(500).json({ error: 'Failed to update floor' });
  }
};

export const deleteFloor = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.floor.delete({
      where: { id: parseInt(id as string) }
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete floor' });
  }
};

