import { Elysia, t } from "elysia";
import { prisma } from "../lib/prisma";
import { authPlugin } from "../plugins/auth";

const DEMO_EMAIL = "demo@projecttracker.dev";

export const authRoutes = new Elysia({
  prefix: "/api/auth",
  detail: { tags: ["Auth"] },
})
  .use(authPlugin)
  .post(
    "/register",
    async ({ body, jwt, set }) => {
      const existing = await prisma.user.findUnique({
        where: { email: body.email.toLowerCase() },
      });

      if (existing) {
        set.status = 409;
        return { message: "Email is already registered" };
      }

      const hashedPassword = await Bun.password.hash(body.password);
      const user = await prisma.user.create({
        data: {
          name: body.name.trim(),
          email: body.email.toLowerCase(),
          password: hashedPassword,
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      });

      const token = await jwt.sign({
        sub: String(user.id),
        email: user.email,
        name: user.name,
      });

      set.status = 201;
      return { token, user };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2, maxLength: 80 }),
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 6, maxLength: 100 }),
      }),
      detail: { summary: "Register a new user account" },
    }
  )
  .post(
    "/login",
    async ({ body, jwt, set }) => {
      const user = await prisma.user.findUnique({
        where: { email: body.email.toLowerCase() },
      });

      if (!user) {
        set.status = 401;
        return { message: "Invalid email or password" };
      }

      const isValid = await Bun.password.verify(body.password, user.password);
      if (!isValid) {
        set.status = 401;
        return { message: "Invalid email or password" };
      }

      const token = await jwt.sign({
        sub: String(user.id),
        email: user.email,
        name: user.name,
      });

      return {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      };
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 1 }),
      }),
      detail: { summary: "Log in with email and password" },
    }
  )
  .post(
    "/demo",
    async ({ jwt, set }) => {
      const demoUser = await prisma.user.findUnique({
        where: { email: DEMO_EMAIL },
        select: { id: true, name: true, email: true, createdAt: true },
      });

      if (!demoUser) {
        set.status = 404;
        return {
          message: "Demo account not seeded yet. Run `bun run db:seed` first.",
        };
      }

      const token = await jwt.sign({
        sub: String(demoUser.id),
        email: demoUser.email,
        name: demoUser.name,
      });

      return { token, user: demoUser };
    },
    {
      detail: { summary: "Login with demo account" },
    }
  )
  .get(
    "/me",
    ({ currentUser, set }) => {
      if (!currentUser) {
        set.status = 401;
        return { message: "Unauthorized" };
      }
      return { user: currentUser };
    },
    {
      detail: { summary: "Get currently authenticated user profile" },
    }
  );
