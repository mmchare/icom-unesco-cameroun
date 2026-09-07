import type { SessionConfig } from "@tanstack/react-start/server";

export function getAdminSessionConfig(): SessionConfig {
  const sessionSecret = process.env["ADMIN_SESSION_SECRET"];
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters");
  }
  return {
    password: sessionSecret,
    name: "icom_admin",
    maxAge: 60 * 60 * 8, // 8h
    cookie: {
      httpOnly: true,
      // The preview is embedded on a different site, so `lax` cookies are
      // rejected there and the successful login immediately looks logged out.
      sameSite: "none",
      secure: true,
      partitioned: true,
      path: "/",
    },
  };
}

export type AdminSession = { authenticated: true; loggedAt: number };