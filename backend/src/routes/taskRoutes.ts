import { Elysia, t } from "elysia";
import { TaskPriority, TaskStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { authPlugin } from "../plugins/auth";

const TaskStatusSchema = t.Enum(TaskStatus);
const TaskPrioritySchema = t.Enum(TaskPriority);

export const taskRoutes = new Elysia({
  prefix: "/api/tasks",
  detail: { tags: ["Tasks"] },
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
    async ({ query, currentUser }) => {
      const tasks = await prisma.task.findMany({
        where: {
          project: { userId: currentUser!.id },
          ...(query.projectId ? { projectId: query.projectId } : {}),
          ...(query.status ? { status: query.status } : {}),
          ...(query.priority ? { priority: query.priority } : {}),
          ...(query.search
            ? {
                OR: [
                  { title: { contains: query.search, mode: "insensitive" } },
                  { description: { contains: query.search, mode: "insensitive" } },
                  { tag: { contains: query.search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      });

      return tasks;
    },
    {
      query: t.Object({
        projectId: t.Optional(t.Numeric()),
        status: t.Optional(TaskStatusSchema),
        priority: t.Optional(TaskPrioritySchema),
        search: t.Optional(t.String()),
      }),
      detail: { summary: "List tasks with optional project, status, priority, and search filters" },
    }
  )
  .post(
    "/",
    async ({ body, currentUser, set }) => {
      const project = await prisma.project.findFirst({
        where: { id: body.projectId, userId: currentUser!.id },
      });

      if (!project) {
        set.status = 404;
        return { message: "Project not found" };
      }

      const targetStatus = body.status ?? TaskStatus.TODO;
      const countInColumn = await prisma.task.count({
        where: { projectId: body.projectId, status: targetStatus },
      });

      const task = await prisma.task.create({
        data: {
          title: body.title.trim(),
          description: body.description?.trim() || null,
          status: targetStatus,
          priority: body.priority ?? TaskPriority.MEDIUM,
          tag: body.tag?.trim().toUpperCase() || "FEATURE",
          position: countInColumn,
          projectId: body.projectId,
        },
      });

      set.status = 201;
      return task;
    },
    {
      body: t.Object({
        title: t.String({ minLength: 1, maxLength: 160 }),
        description: t.Optional(t.String({ maxLength: 1000 })),
        status: t.Optional(TaskStatusSchema),
        priority: t.Optional(TaskPrioritySchema),
        tag: t.Optional(t.String({ minLength: 1, maxLength: 24 })),
        projectId: t.Numeric(),
      }),
      detail: { summary: "Create a new Kanban task inside a project" },
    }
  )
  .patch(
    "/:id",
    async ({ params, body, currentUser, set }) => {
      const existing = await prisma.task.findFirst({
        where: {
          id: params.id,
          project: { userId: currentUser!.id },
        },
      });

      if (!existing) {
        set.status = 404;
        return { message: "Task not found" };
      }

      const updated = await prisma.task.update({
        where: { id: params.id },
        data: {
          ...(body.title !== undefined ? { title: body.title.trim() } : {}),
          ...(body.description !== undefined
            ? { description: body.description.trim() || null }
            : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
          ...(body.priority !== undefined ? { priority: body.priority } : {}),
          ...(body.tag !== undefined ? { tag: body.tag.trim().toUpperCase() } : {}),
          ...(body.position !== undefined ? { position: body.position } : {}),
        },
      });

      return updated;
    },
    {
      params: t.Object({ id: t.Numeric() }),
      body: t.Object({
        title: t.Optional(t.String({ minLength: 1, maxLength: 160 })),
        description: t.Optional(t.String({ maxLength: 1000 })),
        status: t.Optional(TaskStatusSchema),
        priority: t.Optional(TaskPrioritySchema),
        tag: t.Optional(t.String({ minLength: 1, maxLength: 24 })),
        position: t.Optional(t.Numeric({ minimum: 0 })),
      }),
      detail: { summary: "Update task details or move task across Kanban columns" },
    }
  )
  .delete(
    "/:id",
    async ({ params, currentUser, set }) => {
      const existing = await prisma.task.findFirst({
        where: {
          id: params.id,
          project: { userId: currentUser!.id },
        },
      });

      if (!existing) {
        set.status = 404;
        return { message: "Task not found" };
      }

      await prisma.task.delete({ where: { id: params.id } });
      return { message: "Task deleted", id: params.id };
    },
    {
      params: t.Object({ id: t.Numeric() }),
      detail: { summary: "Delete a Kanban task" },
    }
  );
