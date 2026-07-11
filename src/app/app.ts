import express from "express";
import type { Express } from "express";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { corsMiddleware } from "./middlewares/cors.js";
import healthRoutes from "./routes/health.js";
import apiRoutes from "./routes/index.js";
import { swaggerSpec } from "./config/swagger.js";
import { globalErrorHandler } from "./middlewares/globalErrorHandler.js";
import { notFound } from "./middlewares/notFound.js";

const app: Express = express();

app.use(helmet());
app.use(compression());
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/uri-api", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/", healthRoutes);
app.use("/api/v1", apiRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
