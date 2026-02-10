import { Seeder, SeederFactoryManager } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { FloorPlane } from '../entities/FloorPlane';
import { Stall, StallStatus } from '../entities/Stall';
import { PointOfInterest, POIType } from '../entities/PointOfInterest';

export default class InitialSeeder implements Seeder {
    public async run(
        dataSource: DataSource,
        factoryManager: SeederFactoryManager
    ): Promise<any> {
        const floorRepo = dataSource.getRepository(FloorPlane);
        const stallRepo = dataSource.getRepository(Stall);
        const poiRepo = dataSource.getRepository(PointOfInterest);

        // 1. Create Floors
        const floor1 = floorRepo.create({
            name: "Tầng Trệt - Khu Mua Sắm & Ẩm Thực",
            width: 120,
            height: 80
        });
        await floorRepo.save(floor1);

        // 2. Create Stalls for Floor 1 (Organized in Sections)
        const stalls: Partial<Stall>[] = [];

        // --- Electronics Section (Top Left) ---
        for (let i = 0; i < 4; i++) {
            stalls.push({
                code: `E-${i + 1}`,
                name: `Cửa hàng Công nghệ ${i + 1}`,
                description: "Chuyên cung cấp linh kiện và điện thoại",
                ownerName: "Cty TechWorld",
                x: 10 + (i * 12),
                y: 10,
                width: 10,
                height: 8,
                status: i % 3 === 0 ? StallStatus.OCCUPIED : StallStatus.AVAILABLE,
                floor: floor1
            });
        }

        // --- Fashion Section (Middle Middle) ---
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 6; col++) {
                stalls.push({
                    code: `F-${row}-${col}`,
                    name: `Thời trang Trendy ${row}-${col}`,
                    description: "Quần áo nam nữ cao cấp",
                    ownerName: "Fashion Group",
                    x: 10 + (col * 15),
                    y: 30 + (row * 12),
                    width: 12,
                    height: 10,
                    status: (row + col) % 2 === 0 ? StallStatus.OCCUPIED : StallStatus.AVAILABLE,
                    floor: floor1
                });
            }
        }

        // --- Food Court (Bottom Right) ---
        stalls.push({
            code: "KTC-1",
            name: "Phở Lý Quốc Sư",
            description: "Ẩm thực truyền thống",
            ownerName: "Ông Lý",
            x: 80,
            y: 55,
            width: 8,
            height: 8,
            status: StallStatus.OCCUPIED,
            floor: floor1
        });
        stalls.push({
            code: "KTC-2",
            name: "KFC Fastfood",
            description: "Gà rán giòn tan",
            ownerName: "KFC Vietnam",
            x: 90,
            y: 55,
            width: 8,
            height: 8,
            status: StallStatus.OCCUPIED,
            floor: floor1
        });
        stalls.push({
            code: "KTC-3",
            name: "The Coffee House",
            description: "Nơi kết nối bạn bè",
            ownerName: "TCH Corp",
            x: 100,
            y: 55,
            width: 12,
            height: 8,
            status: StallStatus.OCCUPIED,
            floor: floor1
        });

        await stallRepo.save(stallRepo.create(stalls as Stall[]));

        // 3. Create POIs
        const pois = [
            // Entrances
            { name: "Cổng Chính (G)", type: POIType.ENTRANCE, x: 55, y: 78, width: 10, height: 2, floor: floor1 },
            { name: "Cổng Sau", type: POIType.EXIT, x: 55, y: 0, width: 10, height: 2, floor: floor1 },
            
            // WC
            { name: "WC Nam/Nữ", type: POIType.WC, x: 110, y: 10, width: 8, height: 6, floor: floor1 },
            { name: "WC Foodcourt", type: POIType.WC, x: 112, y: 65, width: 6, height: 6, floor: floor1 },
            
            // Vertical access
            { name: "Thang Máy A", type: POIType.STAIRS, x: 10, y: 60, width: 4, height: 4, floor: floor1 },
            { name: "Thang Cuốn", type: POIType.STAIRS, x: 100, y: 35, width: 8, height: 4, floor: floor1 },
            
            // Service
            { name: "Quầy Thông Tin", type: POIType.INFO, x: 58, y: 40, width: 4, height: 4, floor: floor1 },
            { name: "ATM BIDV", type: POIType.ATM, x: 5, y: 75, width: 2, height: 2, floor: floor1 },
            { name: "ATM VCB", type: POIType.ATM, x: 8, y: 75, width: 2, height: 2, floor: floor1 },
            
            // Common Areas
            { name: "Sảnh Trung Tâm", type: POIType.OTHER, x: 45, y: 35, width: 30, height: 15, floor: floor1 },
        ];
        await poiRepo.save(poiRepo.create(pois as PointOfInterest[]));

        console.log('Advanced seeding completed successfully!');
    }
}
