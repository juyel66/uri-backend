import express from "express";
import type { Express } from "express";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import { corsMiddleware } from "./middlewares/cors.js";
import healthRoutes from "./routes/health.js";

const app: Express = express();

app.use(helmet());
app.use(compression());
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/", healthRoutes);

export default app;
