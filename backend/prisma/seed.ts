import { PrismaClient, TaskPriority, TaskStatus } from "@prisma/client";

const prisma = new PrismaClient();

export const DEMO_EMAIL = "demo@projecttracker.dev";
export const DEMO_PASSWORD = "demo1234";

async function main() {
  const hashedPassword = await Bun.password.hash(DEMO_PASSWORD);

  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      name: "Demo Developer",
      email: DEMO_EMAIL,
      password: hashedPassword,
    },
  });

  const existingProjects = await prisma.project.count({
    where: { userId: demoUser.id },
  });

  if (existingProjects === 0) {
    await prisma.project.create({
      data: {
        name: "Client Portal Redesign",
        description: "Modern web portal and REST API built with Bun, Elysia & React",
        color: "#6366f1",
        userId: demoUser.id,
        tasks: {
          create: [
            {
              title: "Design database schema with Prisma",
              description: "Define User, Project, and Task models with relations and enums.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              tag: "DATABASE",
              position: 0,
            },
            {
              title: "Build REST API with Bun + Elysia",
              description: "Implement CRUD endpoints with TypeBox validation and Swagger docs.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              tag: "API",
              position: 1,
            },
            {
              title: "Verify JWT authentication flow",
              description: "Test login, register, token refresh, and protected routes.",
              status: TaskStatus.TESTING,
              priority: TaskPriority.URGENT,
              tag: "AUTH",
              position: 0,
            },
            {
              title: "Implement Kanban drag-and-drop board",
              description: "Allow moving cards across columns with instant status updates.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.HIGH,
              tag: "UI",
              position: 0,
            },
            {
              title: "Fix mobile responsive header overflow",
              description: "Ensure project switcher and action buttons wrap cleanly on small screens.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.MEDIUM,
              tag: "BUG",
              position: 1,
            },
            {
              title: "Deploy frontend to Cloudflare Pages",
              description: "Connect Git repository and configure production API base URL.",
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              tag: "DEVOPS",
              position: 0,
            },
            {
              title: "Add GitLab CI pipeline for automated tests",
              description: "Run bun test automatically on every Merge Request.",
              status: TaskStatus.TODO,
              priority: TaskPriority.LOW,
              tag: "DEVOPS",
              position: 1,
            },
          ],
        },
      },
    });

    await prisma.project.create({
      data: {
        name: "SME E-Books Platform",
        description: "Digital bookstore and publisher dashboard for SMEs",
        color: "#10b981",
        userId: demoUser.id,
        tasks: {
          create: [
            {
              title: "Publisher book upload workflow",
              description: "Allow publishers to upload PDF cover and book metadata.",
              status: TaskStatus.DONE,
              priority: TaskPriority.HIGH,
              tag: "FEATURE",
              position: 0,
            },
            {
              title: "Optimize PostgreSQL search index",
              description: "Speed up book title and author search queries.",
              status: TaskStatus.TESTING,
              priority: TaskPriority.MEDIUM,
              tag: "DATABASE",
              position: 0,
            },
            {
              title: "Build sales analytics summary cards",
              description: "Display monthly downloads and active reader metrics.",
              status: TaskStatus.IN_PROGRESS,
              priority: TaskPriority.MEDIUM,
              tag: "UI",
              position: 0,
            },
            {
              title: "Add automated Playwright E2E checkout test",
              description: "Cover full user purchase flow in staging environment.",
              status: TaskStatus.TODO,
              priority: TaskPriority.LOW,
              tag: "TESTING",
              position: 0,
            },
          ],
        },
      },
    });

    console.log("Seeded demo user and sample projects successfully!");
  } else {
    console.log("Demo data already exists, skipping seed.");
  }
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
