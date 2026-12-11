import { Elysia, t } from "elysia";
import { prisma } from "../lib/prisma";
import { authPlugin } from "../plugins/auth";

export const projectRoutes = new Elysia({
  prefix: "/api/projects",
  detail: { tags: ["Projects"] },
})
  .use(authPlugin)
  .onBeforeHandle(({ currentUser, set }) => {
    if (!currentUser) {
      set.status = 401;
      return { message: "Unauthorized" };
    }
  })
  .get(
    "/",
    async ({ currentUser }) => {
      const projects = await prisma.project.findMany({
        where: { userId: currentUser!.id },
        include: {
          tasks: {
            select: { id: true, status: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return projects.map((project) => {
        const totalTasks = project.tasks.length;
        const doneTasks = project.tasks.filter((task) => task.status === "DONE").length;
        return {
          id: project.id,
          name: project.name,
          description: project.description,
          color: project.color,
          userId: project.userId,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          stats: {
            total: totalTasks,
            done: doneTasks,
            progress: totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100),
          },
        };
      });
    },
    { detail: { summary: "List all projects for the current user with progress stats" } }
  )
  .get(
    "/:id",
    async ({ params, currentUser, set }) => {
      const project = await prisma.project.findFirst({
        where: { id: params.id, userId: currentUser!.id },
        include: {
          tasks: {
            orderBy: [{ position: "asc" }, { createdAt: "asc" }],
          },
        },
      });

      if (!project) {
        set.status = 404;
        return { message: "Project not found" };
      }

      return project;
    },
    {
      params: t.Object({ id: t.Numeric() }),
      detail: { summary: "Get a single project with its Kanban tasks" },
    }
  )
  .post(
    "/",
    async ({ body, currentUser, set }) => {
      const project = await prisma.project.create({
        data: {
          name: body.name.trim(),
          description: body.description?.trim() || null,
          color: body.color || "#6366f1",
          userId: currentUser!.id,
        },
      });

      set.status = 201;
      return {
        ...project,
        stats: { total: 0, done: 0, progress: 0 },
      };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 120 }),
        description: t.Optional(t.String({ maxLength: 500 })),
        color: t.Optional(t.String({ pattern: "^#[0-9a-fA-F]{6}$" })),
      }),
      detail: { summary: "Create a new project" },
    }
  )
  .patch(
    "/:id",
    async ({ params, body, currentUser, set }) => {
      const existing = await prisma.project.findFirst({
        where: { id: params.id, userId: currentUser!.id },
      });

      if (!existing) {
        set.status = 404;
        return { message: "Project not found" };
      }

      const updated = await prisma.project.update({
        where: { id: params.id },
        data: {
          ...(body.name !== undefined ? { name: body.name.trim() } : {}),
          ...(body.description !== undefined
            ? { description: body.description.trim() || null }
            : {}),
          ...(body.color !== undefined ? { color: body.color } : {}),
        },
      });

      return updated;
    },
    {
      params: t.Object({ id: t.Numeric() }),
      body: t.Object({
        name: t.Optional(t.String({ minLength: 1, maxLength: 120 })),
        description: t.Optional(t.String({ maxLength: 500 })),
        color: t.Optional(t.String({ pattern: "^#[0-9a-fA-F]{6}$" })),
      }),
      detail: { summary: "Update a project" },
    }
  )
  .delete(
    "/:id",
    async ({ params, currentUser, set }) => {
      const existing = await prisma.project.findFirst({
        where: { id: params.id, userId: currentUser!.id },
      });

      if (!existing) {
        set.status = 404;
        return { message: "Project not found" };
      }

      await prisma.project.delete({ where: { id: params.id } });
      return { message: "Project deleted", id: params.id };
    },
    {
      params: t.Object({ id: t.Numeric() }),
      detail: { summary: "Delete a project and its tasks" },
    }
  );
