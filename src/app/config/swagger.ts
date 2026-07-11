import swaggerJSDoc from "swagger-jsdoc";
import type { Options } from "swagger-jsdoc";

const swaggerOptions: Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Project URI API",
      version: "1.0.0",
      description: "Authentication and Manual KYC API documentation.",
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local server",
      },
      {
        url: "http://127.0.0.1:5000",
        description: "Local loopback server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    tags: [
      { name: "Authentication" },
      { name: "KYC" },
      { name: "Admin KYC" },
    ],
  },
  apis: ["src/app/modules/**/*.routes.ts", "dist/app/modules/**/*.routes.js"],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);
