import "reflect-metadata";
import { DataSource, DataSourceOptions } from "typeorm";
import { SeederOptions } from "typeorm-extension";
import dotenv from "dotenv";

dotenv.config();

const options: DataSourceOptions & SeederOptions = {
    type: "mysql",
    url: process.env.DATABASE_URL,
    synchronize: true, // Auto-create tables in dev mode
    logging: true,
    entities: ["src/entities/**/*.ts"],
    migrations: ["src/migrations/**/*.ts"],
    subscribers: [],
    seeds: ["src/seeds/**/*{.ts,.js}"],
    factories: ["src/factories/**/*{.ts,.js}"],
};

export const AppDataSource = new DataSource(options);
