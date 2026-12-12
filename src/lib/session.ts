import { cookies } from "next/headers";
import { readDb, type Admin, type User } from "@/lib/db";

export async function currentSession() {
  const jar = await cookies();
  const token = jar.get("caspian_session")?.value;
  if (!token) return null;
  const db = readDb();
  const session = db.sessions.find((item) => item.token === token && item.expires > Date.now());
  if (!session) return null;
  if (session.kind === "customer") {
    const user = db.users.find((item) => item.id === session.userId) ?? null;
    return user ? { kind: "customer" as const, user } : null;
  }
  const admin = db.admins.find((item) => item.id === session.userId) ?? null;
  return admin ? { kind: "admin" as const, admin } : null;
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set("caspian_session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete("caspian_session");
}

export function publicUser(user: User) {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    hasAddress: Boolean(user.cpf && user.cep && user.street),
  };
}

export function publicAdmin(admin: Admin) {
  return { name: admin.name, email: admin.email, role: admin.role, locale: admin.locale };
}
