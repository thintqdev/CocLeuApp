import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getZonesByFloor = async (req: Request, res: Response) => {
  const { floorId } = req.query;
  try {
    const zones = await prisma.zone.findMany({
      where: floorId ? { floorId: parseInt(floorId as string) } : {},
      include: {
        _count: {
          select: { units: true }
        }
      }
    });
    res.json(zones);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch zones' });
  }
};

export const getZoneDetails = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const zone = await prisma.zone.findUnique({
      where: { id: parseInt(id as string) },
      include: {
        floor: true,
        units: true
      }
    });
    if (!zone) return res.status(404).json({ error: 'Zone not found' });
    res.json(zone);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch zone details' });
  }
};

export const createZone = async (req: Request, res: Response) => {
  const { name, description, color, floorId, width, length, area, x, y, type } = req.body;
  try {
    const w = width ? parseFloat(width) : null;
    const l = length ? parseFloat(length) : null;
    const a = area ? parseFloat(area) : null;
    const posX = x ? parseFloat(x) : 0;
    const posY = y ? parseFloat(y) : 0;

    const zone = await prisma.zone.create({
      data: {
        name,
        description,
        color,
        floorId: parseInt(floorId as string),
        width: w,
        length: l,
        area: a || (w && l ? w * l : null),
        x: posX,
        y: posY,
        type: type || 'SALES'
      }
    });
    res.status(201).json(zone);
  } catch (error) {
    console.error('createZone error:', error);
    res.status(500).json({ error: 'Failed to create zone' });
  }
};

export const updateZone = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description, color, width, length, area, x, y, type } = req.body;
  try {
    const w = width ? parseFloat(width) : null;
    const l = length ? parseFloat(length) : null;
    const a = area ? parseFloat(area) : null;
    const posX = x ? parseFloat(x) : 0;
    const posY = y ? parseFloat(y) : 0;

    const zone = await prisma.zone.update({
      where: { id: parseInt(id as string) },
      data: {
        name,
        description,
        color,
        width: w,
        length: l,
        area: a || (w && l ? w * l : null),
        x: posX,
        y: posY,
        type
      }
    });
    res.json(zone);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update zone' });
  }
};

export const deleteZone = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.zone.delete({
      where: { id: parseInt(id as string) }
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete zone' });
  }
};

export const batchUpdateZones = async (req: Request, res: Response) => {
  const { zones, floorId } = req.body; 
  try {
    // If floorId is provided, we sync all zones (delete ones not in the list)
    if (floorId) {
      const existingZones = await prisma.zone.findMany({
        where: { floorId: parseInt(floorId) }
      });
      const zoneIdsToKeep = zones.filter((z: any) => z.id && typeof z.id === 'number').map((z: any) => z.id);
      const zonesToDelete = existingZones.filter(ez => !zoneIdsToKeep.includes(ez.id));
      
      if (zonesToDelete.length > 0) {
        await prisma.zone.deleteMany({
          where: { id: { in: zonesToDelete.map(z => z.id) } }
        });
      }
    }

    const updates = zones.map((z: any) => {
      const data = {
        name: z.name,
        description: z.description,
        color: z.color,
        x: parseFloat(z.x),
        y: parseFloat(z.y),
        width: parseFloat(z.width),
        length: parseFloat(z.length),
        area: parseFloat(z.width) * parseFloat(z.length),
        type: z.type || 'SALES'
      };

      if (z.id && typeof z.id === 'number') {
        return prisma.zone.update({
          where: { id: z.id },
          data
        });
      } else {
        return prisma.zone.create({
          data: {
            ...data,
            floorId: parseInt(floorId)
          }
        });
      }
    });

    await Promise.all(updates);
    res.json({ message: 'Batch update successful' });
  } catch (error) {
    console.error('batchUpdateZones error:', error);
    res.status(500).json({ error: 'Failed to batch update zones' });
  }
};
