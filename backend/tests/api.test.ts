import { describe, expect, it } from "bun:test";
import { app } from "../src/app";

describe("Software House Project Tracker API", () => {
  let demoToken = "";
  let createdProjectId = 0;
  let createdTaskId = 0;

  it("returns API health status", async () => {
    const res = await app.handle(new Request("http://localhost/api/health"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string };
    expect(body.status).toBe("ok");
  });

  it("blocks unauthenticated access to projects", async () => {
    const res = await app.handle(new Request("http://localhost/api/projects"));
    expect(res.status).toBe(401);
  });

  it("logs in using 1-click demo endpoint", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/auth/demo", { method: "POST" })
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { token: string; user: { email: string } };
    expect(body.token).toBeTruthy();
    expect(body.user.email).toBe("demo@projecttracker.dev");
    demoToken = body.token;
  });

  it("creates, reads, updates, and deletes a project and Kanban task", async () => {
    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${demoToken}`,
    };

    // 1. Create Project
    const createProjectRes = await app.handle(
      new Request("http://localhost/api/projects", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          name: "Automated Test Sprint",
          description: "Temporary project created during bun test",
          color: "#f59e0b",
        }),
      })
    );
    expect(createProjectRes.status).toBe(201);
    const project = (await createProjectRes.json()) as { id: number; name: string };
    createdProjectId = project.id;
    expect(project.name).toBe("Automated Test Sprint");

    // 2. Create Task in TODO
    const createTaskRes = await app.handle(
      new Request("http://localhost/api/tasks", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          title: "Verify Kanban move endpoint",
          priority: "HIGH",
          tag: "TESTING",
          projectId: createdProjectId,
        }),
      })
    );
    expect(createTaskRes.status).toBe(201);
    const task = (await createTaskRes.json()) as { id: number; status: string };
    createdTaskId = task.id;
    expect(task.status).toBe("TODO");

    // 3. Move Task from TODO -> DONE
    const moveTaskRes = await app.handle(
      new Request(`http://localhost/api/tasks/${createdTaskId}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ status: "DONE", position: 0 }),
      })
    );
    expect(moveTaskRes.status).toBe(200);
    const movedTask = (await moveTaskRes.json()) as { status: string };
    expect(movedTask.status).toBe("DONE");

    // 4. Reject invalid task payload (TypeBox validation)
    const invalidTaskRes = await app.handle(
      new Request("http://localhost/api/tasks", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ title: "", projectId: createdProjectId }),
      })
    );
    expect(invalidTaskRes.status).toBe(400);

    // 5. Clean up task & project
    const deleteTaskRes = await app.handle(
      new Request(`http://localhost/api/tasks/${createdTaskId}`, {
        method: "DELETE",
        headers: authHeaders,
      })
    );
    expect(deleteTaskRes.status).toBe(200);

    const deleteProjectRes = await app.handle(
      new Request(`http://localhost/api/projects/${createdProjectId}`, {
        method: "DELETE",
        headers: authHeaders,
      })
    );
    expect(deleteProjectRes.status).toBe(200);
  });
});
