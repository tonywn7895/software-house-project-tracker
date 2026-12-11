import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export const jwtPlugin = new Elysia({ name: "jwt-plugin" }).use(
  jwt({
    name: "jwt",
    secret: process.env.JWT_SECRET || "dev-super-secret-change-in-production",
    exp: "7d",
  })
);

export const authPlugin = new Elysia({ name: "auth-plugin" })
  .use(jwtPlugin)
  .derive({ as: "scoped" }, async ({ jwt, headers }) => {
    const authHeader = headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { currentUser: null as AuthUser | null };
    }

    const token = authHeader.slice(7);
    const payload = await jwt.verify(token);

    if (
      !payload ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return { currentUser: null as AuthUser | null };
    }

    const id = Number(payload.sub);
    if (Number.isNaN(id)) {
      return { currentUser: null as AuthUser | null };
    }

    return {
      currentUser: {
        id,
        email: payload.email,
        name: payload.name,
      } as AuthUser | null,
    };
  });
