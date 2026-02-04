import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.unit.deleteMany();
  await prisma.zone.deleteMany();
  await (prisma as any).floor.deleteMany();

  // Create Floor 1
  const floor1 = await (prisma as any).floor.create({
    data: {
      name: 'Tầng 1',
      description: 'Chợ Thực phẩm tươi sống & Đồ khô',
      width: 45.0,
      length: 26.1,
      totalArea: 652.35,
    },
  });

  const zonesF1 = [
    { name: 'Cá tươi', color: '#3b82f6', width: 1.8, length: 5.0, area: 9.0, x: 2.0, y: 2.0 },
    { name: 'Cá tạp', color: '#60a5fa', width: 1.8, length: 3.0, area: 5.4, x: 2.0, y: 8.0 },
    { name: 'Rau - củ - quả', color: '#10b981', width: 1.5, length: 10.0, area: 15.0, x: 5.0, y: 2.0 },
    { name: 'Gà mổ', color: '#f59e0b', width: 1.3, length: 4.0, area: 5.2, x: 8.0, y: 2.0 },
    { name: 'Thịt bò', color: '#ef4444', width: 1.3, length: 4.0, area: 5.2, x: 11.0, y: 2.0 },
    { name: 'Thịt lợn', color: '#dc2626', width: 2.0, length: 8.0, area: 16.0, x: 14.0, y: 2.0 },
    { name: 'Thực phẩm khô', color: '#d97706', width: 2.2, length: 5.0, area: 11.0, x: 18.0, y: 2.0 },
    { name: 'Đồ hộp', color: '#b45309', width: 2.2, length: 3.0, area: 6.6, x: 18.0, y: 8.0 },
    { name: 'Đông lạnh', color: '#0ea5e9', width: 6.0, length: 6.0, area: 36.0, x: 22.0, y: 2.0 },
    { name: 'Trứng gà + vịt', color: '#fbbf24', width: 1.8, length: 4.0, area: 7.2, x: 22.0, y: 10.0 },
    { name: 'Thức ăn chín', color: '#f97316', width: 1.8, length: 4.0, area: 7.2, x: 26.0, y: 10.0 },
  ];

  for (const zoneData of zonesF1) {
    await (prisma as any).zone.create({
      data: {
        ...zoneData,
        floorId: floor1.id,
      },
    });
  }

  // Create Floor 2
  const floor2 = await (prisma as any).floor.create({
    data: {
      name: 'Tầng 2',
      description: 'Chợ Thời trang & Đồ gia dụng',
      width: 45.0,
      length: 26.1,
      totalArea: 513.53,
    },
  });

  const zonesF2 = [
    { name: 'Giày dép, cặp số, túi sách', color: '#8b5cf6', width: 10.0, length: 15.0, area: 150.0, x: 2.0, y: 2.0 },
    { name: 'Hàng khô, vàng mã', color: '#ec4899', width: 8.0, length: 10.0, area: 80.0, x: 15.0, y: 2.0 },
    { name: 'Nhôm nhựa + sành sứ thủy tinh', color: '#64748b', width: 12.0, length: 20.0, area: 240.0, x: 25.0, y: 2.0 },
  ];

  for (const zoneData of zonesF2) {
    await (prisma as any).zone.create({
      data: {
        ...zoneData,
        floorId: floor2.id,
      },
    });
  }

  // Create Floor 3
  const floor3 = await (prisma as any).floor.create({
    data: {
      name: 'Tầng 3',
      description: 'Văn phòng BQL & Dịch vụ',
      width: 45.0,
      length: 26.1,
      totalArea: 503.53,
    },
  });

  console.log('Seed completed with spatial data!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
