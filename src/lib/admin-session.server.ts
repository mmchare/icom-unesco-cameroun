import type { SessionConfig } from "@tanstack/react-start/server";

// Encrypted cookie config used by the admin area. The secret is required at
// runtime; we throw early at server-fn invocation if it's missing rather
// than at module load (so client bundles never touch it).
export function getAdminSessionConfig(): SessionConfig {
  const password = process.env.ADMIN_SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET must be set and at least 32 characters long",
    );
  }
  return {
    password,
    name: "icom_admin",
    maxAge: 60 * 60 * 8, // 8h
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
    },
  };
}

export type AdminSession = { authenticated: true; loggedAt: number };