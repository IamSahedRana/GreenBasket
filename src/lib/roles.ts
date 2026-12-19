export type Role = "customer" | "manager" | "admin";

export function roleHome(role: Role): "/dashboard" | "/manager" | "/admin" {
  if (role === "admin") return "/admin";
  if (role === "manager") return "/manager";
  return "/dashboard";
}

export function safeRedirect(path: string | null | undefined): string | null {
  if (!path) return null;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}
