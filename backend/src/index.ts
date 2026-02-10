import "reflect-metadata";
import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { AppDataSource } from "./data-source";

import floorRoutes from './routes/floorRoutes';
import stallRoutes from './routes/stallRoutes';
import poiRoutes from './routes/poiRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT || 5005;

// Middleware
app.use(cors());
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.use('/api/floors', floorRoutes);
app.use('/api/stalls', stallRoutes);
app.use('/api/pois', poiRoutes);

// Health check
app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'CocLeu API Server is running!' });
});

// AppDataSource initialization
AppDataSource.initialize()
  .then(() => {
    console.log("Data Source has been initialized!");
    app.listen(port, () => {
      console.log(`[server]: Server is running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Error during Data Source initialization:", error);
  });

process.on('SIGINT', async () => {
    /* 
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
    }
    */
  process.exit(0);
});

