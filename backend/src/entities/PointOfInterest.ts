import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { FloorPlane } from "./FloorPlane";

export enum POIType {
    ENTRANCE = "ENTRANCE",
    EXIT = "EXIT",
    WC = "WC",
    STAIRS = "STAIRS",
    FOOD_COURT = "FOOD_COURT",
    ATM = "ATM",
    INFO = "INFO",
    PARKING = "PARKING",
    OTHER = "OTHER"
}

@Entity()
export class PointOfInterest {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    @Column({
        type: "enum",
        enum: POIType,
        default: POIType.OTHER
    })
    type!: POIType;

    @Column({ type: "int" })
    x!: number;

    @Column({ type: "int" })
    y!: number;

    @Column({ type: "int", default: 1 })
    width!: number;

    @Column({ type: "int", default: 1 })
    height!: number;

    @ManyToOne(() => FloorPlane, (floor) => floor.pois)
    floor!: FloorPlane;
}
