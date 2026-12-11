import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { authRoutes } from "./routes/authRoutes";
import { projectRoutes } from "./routes/projectRoutes";
import { taskRoutes } from "./routes/taskRoutes";

export const app = new Elysia()
  .use(
    cors({
      origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  )
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "Software House Project Tracker API",
          version: "1.0.0",
          description:
            "Kanban Project & Task Tracker REST API built with Bun, Elysia, TypeScript, and Prisma (PostgreSQL).",
        },
        tags: [
          { name: "Health", description: "Server status endpoints" },
          { name: "Auth", description: "Registration, login, and demo authentication" },
          { name: "Projects", description: "Project management endpoints" },
          { name: "Tasks", description: "Kanban task CRUD and column movement" },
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
      },
    })
  )
  .onError(({ code, error, set }) => {
    if (code === "VALIDATION") {
      set.status = 400;
      return {
        message: "Validation failed",
        error: error.message,
      };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return { message: "Route not found" };
    }

    console.error("Unhandled API error:", error);
    set.status = 500;
    return { message: "Internal Server Error" };
  })
  .get(
    "/",
    () => ({
      name: "Software House Project Tracker API",
      status: "ok",
      runtime: "Bun + Elysia",
      docs: "/swagger",
    }),
    { detail: { tags: ["Health"], summary: "API root status" } }
  )
  .get(
    "/api/health",
    () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
    }),
    { detail: { tags: ["Health"], summary: "Health check" } }
  )
  .use(authRoutes)
  .use(projectRoutes)
  .use(taskRoutes);
