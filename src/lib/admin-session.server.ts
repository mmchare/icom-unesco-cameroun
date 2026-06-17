import type { SessionConfig } from "@tanstack/react-start/server";
import { createHash } from "crypto";

// Encrypted cookie config used by the admin area. We derive the cookie
// encryption key from ADMIN_PASSWORD (SHA-256 hex = 64 chars) so the user
// only needs to configure a single simple password.
export function getAdminSessionConfig(): SessionConfig {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("ADMIN_PASSWORD must be set");
  }
  const password = createHash("sha256")
    .update(`icom-admin-session::${adminPassword}`)
    .digest("hex");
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