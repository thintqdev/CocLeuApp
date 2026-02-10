import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Stall } from "./Stall";
import { PointOfInterest } from "./PointOfInterest";

@Entity()
export class FloorPlane {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string; // Tầng 1, Chợ A

    @Column({ type: "int", default: 100 })
    width!: number; // Kích thước grid X (ví dụ 100m)

    @Column({ type: "int", default: 100 })
    height!: number; // Kích thước grid Y (ví dụ 100m)

    @OneToMany(() => Stall, (stall) => stall.floor)
    stalls!: Stall[];

    @OneToMany(() => PointOfInterest, (poi) => poi.floor)
    pois!: PointOfInterest[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
