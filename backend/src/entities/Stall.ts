import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { FloorPlane } from "./FloorPlane";

export enum StallStatus {
    AVAILABLE = "AVAILABLE", // Còn trống
    OCCUPIED = "OCCUPIED",   // Đã thuê
    MAINTENANCE = "MAINTENANCE" // Đang sửa chữa
}

@Entity()
export class Stall {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    code!: string; // Mã sạp (A-01, B-02)

    @Column()
    name!: string; // Tên hiển thị (Tạp hóa bà Ba)

    @Column({ type: "text", nullable: true })
    description!: string; // Mô tả mặt hàng: "Bán thịt gà, vịt" (Cho AI search)

    @Column()
    ownerName!: string; // Tên chủ sạp

    // Tọa độ trên lưới (Góc trên bên trái của sạp)
    @Column({ type: "int" })
    x!: number; 

    @Column({ type: "int" })
    y!: number;

    // Kích thước sạp (Mặc định 4x4)
    @Column({ type: "int", default: 4 })
    width!: number;

    @Column({ type: "int", default: 4 })
    height!: number;

    @Column({
        type: "enum",
        enum: StallStatus,
        default: StallStatus.OCCUPIED
    })
    status!: StallStatus;

    @ManyToOne(() => FloorPlane, (floor) => floor.stalls)
    floor!: FloorPlane;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
