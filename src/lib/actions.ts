"use server";

import { randomBytes, randomInt } from "crypto";
import { revalidatePath } from "next/cache";
import { addressComplete, digits, quote, validCpf } from "@/lib/format";
import type { Locale } from "@/lib/locale";
import { isLocale } from "@/lib/locale";
import {
  hashCode,
  hashPassword,
  note,
  paidGoodsCents,
  productFrom,
  syncRewards,
  verifyPassword,
  withDb,
  type OrderItem,
  type Role,
} from "@/lib/db";
import { clearSessionCookie, currentSession, setSessionCookie } from "@/lib/session";

export type ActionError =
  | "invalid_phone"
  | "need_name"
  | "too_many"
  | "bad_code"
  | "invalid_cpf"
  | "need_address"
  | "empty_cart"
  | "out_of_stock"
  | "unauthorized"
  | "bad_login"
  | "forbidden";

function phoneOk(phone: string) {
  const value = digits(phone);
  return value.length === 11 ? value : null;
}

export async function requestOtp(input: { phone: string; firstName: string; lastName: string }) {
  const phone = phoneOk(input.phone);
  if (!phone) return { ok: false as const, error: "invalid_phone" as const };
  const code = String(randomInt(0, 1000000)).padStart(6, "0");
  const result = await withDb((db) => {
    const existing = db.users.find((user) => user.phone === phone);
    if (!existing && (!input.firstName.trim() || !input.lastName.trim())) {
      return { ok: false as const, error: "need_name" as const };
    }
    const recent = db.otps.filter((otp) => otp.phone === phone && Date.now() - otp.sentAt < 10 * 60 * 1000);
    if (recent.length >= 5) return { ok: false as const, error: "too_many" as const };
    db.otps = db.otps.filter((otp) => otp.phone !== phone);
    db.otps.push({
      phone,
      codeHash: hashCode(phone, code),
      expires: Date.now() + 5 * 60 * 1000,
      attempts: 0,
      sentAt: Date.now(),
    });
    return { ok: true as const };
  });
  if (!result.ok) return result;
  return { ok: true as const, devCode: code };
}

export async function verifyOtp(input: { phone: string; code: string; firstName: string; lastName: string }) {
  const phone = phoneOk(input.phone);
  if (!phone) return { ok: false as const, error: "invalid_phone" as const };
  const token = randomBytes(24).toString("hex");
  const result = await withDb((db) => {
    const otp = db.otps.find((item) => item.phone === phone);
    if (!otp || otp.expires < Date.now()) return { ok: false as const, error: "bad_code" as const };
    otp.attempts += 1;
    if (otp.attempts > 5 || otp.codeHash !== hashCode(phone, digits(input.code))) {
      return { ok: false as const, error: "bad_code" as const };
    }
    db.otps = db.otps.filter((item) => item.phone !== phone);
    let user = db.users.find((item) => item.phone === phone);
    if (!user) {
      if (!input.firstName.trim() || !input.lastName.trim()) {
        return { ok: false as const, error: "need_name" as const };
      }
      user = {
        id: `usr_${randomBytes(4).toString("hex")}`,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        phone,
        cpf: "",
        cep: "",
        street: "",
        number: "",
        complement: "",
        district: "",
        city: "",
        state: "",
        marketing: false,
      };
      db.users.push(user);
    }
    db.sessions = db.sessions.filter((session) => session.userId !== user!.id || session.kind !== "customer");
    db.sessions.push({
      token,
      kind: "customer",
      userId: user.id,
      expires: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });
    const address = {
      cpf: user.cpf,
      cep: user.cep,
      street: user.street,
      number: user.number,
      complement: user.complement,
      district: user.district,
      city: user.city,
      state: user.state || "SP",
    };
    return { ok: true as const, hasAddress: addressComplete(address), address };
  });
  if (!result.ok) return result;
  await setSessionCookie(token);
  return result;
}

export async function placeOrder(input: {
  items: { id: string; qty: number }[];
  method: "pix" | "card";
  cpf: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  marketing: boolean;
}) {
  const session = await currentSession();
  if (!session || session.kind !== "customer") {
    return { ok: false as const, error: "unauthorized" as const };
  }
  if (!validCpf(input.cpf)) return { ok: false as const, error: "invalid_cpf" as const };
  const cep = digits(input.cep);
  if (cep.length !== 8 || !input.street.trim() || !input.number.trim() || !input.district.trim() || !input.city.trim() || input.state.trim().length < 2) {
    return { ok: false as const, error: "need_address" as const };
  }
  const clean = input.items
    .map((item) => ({ id: item.id, qty: Math.floor(item.qty) }))
    .filter((item) => item.qty > 0);
  if (clean.length === 0) return { ok: false as const, error: "empty_cart" as const };

  const result = await withDb((db) => {
    const user = db.users.find((item) => item.id === session.user.id);
    if (!user) return { ok: false as const, error: "unauthorized" as const };
    const wanted = new Map<string, number>();
    for (const item of clean) wanted.set(item.id, (wanted.get(item.id) ?? 0) + item.qty);
    const lines: { id: string; qty: number; unitCents: number; namePt: string; stock: number }[] = [];
    for (const [id, qty] of wanted) {
      const live = productFrom(db, id);
      if (!live || live.stock < qty) return { ok: false as const, error: "out_of_stock" as const };
      lines.push({ id, qty, unitCents: live.priceCents, namePt: live.i18n.pt.name, stock: live.stock });
    }
    const items: OrderItem[] = [];
    let merchandise = 0;
    for (const line of lines) {
      merchandise += line.unitCents * line.qty;
      items.push({ productId: line.id, qty: line.qty, unitCents: line.unitCents, namePt: line.namePt });
      const override = db.overrides[line.id] ?? {};
      override.stock = line.stock - line.qty;
      db.overrides[line.id] = override;
    }
    const priced = quote(merchandise, input.method);
    user.cpf = digits(input.cpf);
    user.cep = cep;
    user.street = input.street.trim();
    user.number = input.number.trim();
    user.complement = input.complement.trim();
    user.district = input.district.trim();
    user.city = input.city.trim();
    user.state = input.state.trim().toUpperCase().slice(0, 2);
    user.marketing = Boolean(input.marketing);
    const id = `P${Date.now().toString(36).toUpperCase()}`;
    db.orders.unshift({
      id,
      userId: user.id,
      items,
      merchandiseCents: merchandise,
      shippingCents: priced.shippingCents,
      discountCents: priced.discountCents,
      totalCents: priced.totalCents,
      method: input.method,
      status: "paid",
      createdAt: new Date().toISOString(),
    });
    syncRewards(db, user.id);
    return { ok: true as const, id, balance: paidGoodsCents(db, user.id) };
  });
  revalidatePath("/", "layout");
  return result;
}

export async function logout() {
  const session = await currentSession();
  if (session) {
    await withDb((db) => {
      db.sessions = db.sessions.filter((item) => {
        if (session.kind === "customer") return item.userId !== session.user.id;
        return item.userId !== session.admin.id;
      });
    });
  }
  await clearSessionCookie();
  revalidatePath("/", "layout");
}

export async function adminLogin(email: string, password: string) {
  const token = randomBytes(24).toString("hex");
  const result = await withDb((db) => {
    const admin = db.admins.find((item) => item.email.toLowerCase() === email.trim().toLowerCase());
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return { ok: false as const, error: "bad_login" as const };
    }
    db.sessions = db.sessions.filter((item) => item.userId !== admin.id || item.kind !== "admin");
    db.sessions.push({
      token,
      kind: "admin",
      userId: admin.id,
      expires: Date.now() + 12 * 60 * 60 * 1000,
    });
    return { ok: true as const, locale: admin.locale };
  });
  if (!result.ok) return result;
  await setSessionCookie(token);
  revalidatePath("/", "layout");
  return result;
}

function can(role: Role, area: "catalog" | "orders" | "rewards" | "team") {
  if (role === "owner") return true;
  if (role === "viewer") return false;
  if (area === "team") return false;
  return role === area;
}

export async function saveProduct(input: {
  id: string;
  price: string;
  stock: string;
  namePt: string;
  nameFa: string;
  nameEn: string;
  descriptionPt: string;
  descriptionFa: string;
  descriptionEn: string;
}) {
  const session = await currentSession();
  if (!session || session.kind !== "admin" || !can(session.admin.role, "catalog")) {
    return { ok: false as const, error: "forbidden" as const };
  }
  const price = Math.round(Number(input.price.replace(",", ".")) * 100);
  const stock = Math.floor(Number(input.stock));
  if (!Number.isFinite(price) || price < 100 || !Number.isFinite(stock) || stock < 0) {
    return { ok: false as const, error: "forbidden" as const };
  }
  await withDb((db) => {
    db.overrides[input.id] = {
      ...db.overrides[input.id],
      priceCents: price,
      stock,
      name: {
        pt: input.namePt.trim(),
        fa: input.nameFa.trim(),
        en: input.nameEn.trim(),
      },
      description: {
        pt: input.descriptionPt.trim(),
        fa: input.descriptionFa.trim(),
        en: input.descriptionEn.trim(),
      },
    };
    if (session.kind === "admin") note(db, session.admin.id, "catalog", input.id);
  });
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function setOrderStatus(id: string, status: "shipped" | "cancelled") {
  const session = await currentSession();
  if (!session || session.kind !== "admin" || !can(session.admin.role, "orders")) {
    return { ok: false as const, error: "forbidden" as const };
  }
  await withDb((db) => {
    const order = db.orders.find((item) => item.id === id);
    if (!order || order.status === "cancelled") return;
    if (status === "cancelled") {
      for (const item of order.items) {
        const live = productFrom(db, item.productId);
        const override = db.overrides[item.productId] ?? {};
        override.stock = (live?.stock ?? 0) + item.qty;
        db.overrides[item.productId] = override;
      }
    }
    order.status = status;
    syncRewards(db, order.userId);
    if (session.kind === "admin") note(db, session.admin.id, status, id);
  });
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function assignReward(rewardId: string, productId: string) {
  const session = await currentSession();
  if (!session || session.kind !== "admin" || !can(session.admin.role, "rewards")) {
    return { ok: false as const, error: "forbidden" as const };
  }
  const result = await withDb((db) => {
    const reward = db.rewards.find((item) => item.id === rewardId);
    const live = productFrom(db, productId);
    if (!reward || reward.status !== "pending" || !live) {
      return { ok: false as const, error: "forbidden" as const };
    }
    if (live.stock < 1) return { ok: false as const, error: "out_of_stock" as const };
    const override = db.overrides[productId] ?? {};
    override.stock = live.stock - 1;
    db.overrides[productId] = override;
    reward.status = "assigned";
    reward.productId = productId;
    if (session.kind === "admin") note(db, session.admin.id, "gift", `${rewardId}:${productId}`);
    return { ok: true as const };
  });
  revalidatePath("/", "layout");
  return result;
}

export async function inviteAdmin(input: {
  name: string;
  email: string;
  password: string;
  role: Role;
  locale: string;
}) {
  const session = await currentSession();
  if (!session || session.kind !== "admin" || session.admin.role !== "owner") {
    return { ok: false as const, error: "forbidden" as const };
  }
  if (!input.name.trim() || !input.email.includes("@") || input.password.length < 8) {
    return { ok: false as const, error: "forbidden" as const };
  }
  if (!["catalog", "orders", "rewards", "viewer"].includes(input.role)) {
    return { ok: false as const, error: "forbidden" as const };
  }
  const locale: Locale = isLocale(input.locale) ? input.locale : "pt";
  const created = await withDb((db) => {
    if (db.admins.some((admin) => admin.email.toLowerCase() === input.email.trim().toLowerCase())) {
      return false;
    }
    db.admins.push({
      id: `adm_${randomBytes(3).toString("hex")}`,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: hashPassword(input.password),
      role: input.role,
      locale,
    });
    note(db, session.admin.id, "invite", input.email.trim().toLowerCase());
    return true;
  });
  revalidatePath("/", "layout");
  return created ? { ok: true as const } : { ok: false as const, error: "forbidden" as const };
}
