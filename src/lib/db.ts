import { createHash, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { CATALOG, type Product } from "@/lib/catalog";
import { GIFT_CENTS } from "@/lib/format";
import type { Locale } from "@/lib/locale";

export type Role = "owner" | "catalog" | "orders" | "rewards" | "viewer";

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  cpf: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  marketing: boolean;
};

export type Admin = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  locale: Locale;
};

export type Session = {
  token: string;
  kind: "customer" | "admin";
  userId: string;
  expires: number;
};

export type OrderItem = {
  productId: string;
  qty: number;
  unitCents: number;
  namePt: string;
};

export type Order = {
  id: string;
  userId: string;
  items: OrderItem[];
  merchandiseCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  method: "pix" | "card";
  status: "paid" | "shipped" | "cancelled";
  createdAt: string;
};

export type Reward = {
  id: string;
  userId: string;
  sequence: number;
  status: "pending" | "assigned";
  productId: string | null;
  createdAt: string;
};

export type Otp = {
  phone: string;
  codeHash: string;
  expires: number;
  attempts: number;
  sentAt: number;
};

export type Override = {
  priceCents?: number;
  stock?: number;
  name?: Partial<Record<Locale, string>>;
  description?: Partial<Record<Locale, string>>;
};

export type Audit = {
  at: string;
  adminId: string;
  action: string;
  detail: string;
};

export type Db = {
  users: User[];
  admins: Admin[];
  sessions: Session[];
  otps: Otp[];
  orders: Order[];
  rewards: Reward[];
  overrides: Record<string, Override>;
  audit: Audit[];
};

const file = path.join(process.cwd(), "data", "store.json");

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 32);
  const prev = Buffer.from(hash, "hex");
  if (next.length !== prev.length) return false;
  return timingSafeEqual(next, prev);
}

export function hashCode(phone: string, code: string) {
  return createHash("sha256").update(`caspian:${phone}:${code}`).digest("hex");
}

function seed(): Db {
  const passwordHash = hashPassword("Caspian-demo");
  return {
    users: [],
    admins: [
      {
        id: "adm_owner",
        name: "مالک",
        email: "owner@caspian.demo",
        passwordHash,
        role: "owner",
        locale: "fa",
      },
      {
        id: "adm_ana",
        name: "Ana",
        email: "ana@caspian.demo",
        passwordHash,
        role: "catalog",
        locale: "pt",
      },
    ],
    sessions: [],
    otps: [],
    orders: [],
    rewards: [],
    overrides: {},
    audit: [],
  };
}

function normalize(db: Db): Db {
  db.audit ??= [];
  db.overrides ??= {};
  db.users ??= [];
  for (const user of db.users) user.marketing ??= false;
  return db;
}

export function readDb(): Db {
  try {
    return normalize(JSON.parse(readFileSync(file, "utf8")) as Db);
  } catch {
    const db = seed();
    writeDb(db);
    return db;
  }
}

export function writeDb(db: Db) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(db, null, 2), "utf8");
}

let queue: Promise<unknown> = Promise.resolve();

export function withDb<T>(fn: (db: Db) => T): Promise<T> {
  const run = queue.then(() => {
    const db = readDb();
    const result = fn(db);
    writeDb(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function applyOverride(product: Product, override?: Override): Product {
  if (!override) return product;
  const next: Product = {
    ...product,
    priceCents: override.priceCents ?? product.priceCents,
    stock: override.stock ?? product.stock,
    i18n: {
      pt: { ...product.i18n.pt },
      fa: { ...product.i18n.fa },
      en: { ...product.i18n.en },
    },
  };
  for (const locale of ["pt", "fa", "en"] as const) {
    const description = override.description?.[locale];
    const name = override.name?.[locale];
    if (description) next.i18n[locale].description = description;
    if (name) next.i18n[locale].name = name;
  }
  return next;
}

export function productFrom(db: Db, id: string) {
  const base = CATALOG.find((product) => product.id === id);
  if (!base) return null;
  return applyOverride(base, db.overrides[id]);
}

export function note(db: Db, adminId: string, action: string, detail: string) {
  db.audit.unshift({ at: new Date().toISOString(), adminId, action, detail });
  db.audit = db.audit.slice(0, 40);
}

export function getProducts() {
  const db = readDb();
  return CATALOG.map((product) => applyOverride(product, db.overrides[product.id]));
}

export function getProduct(id: string) {
  return getProducts().find((product) => product.id === id) ?? null;
}

export function paidGoodsCents(db: Db, userId: string) {
  return db.orders
    .filter((order) => order.userId === userId && order.status !== "cancelled")
    .reduce((sum, order) => sum + order.merchandiseCents - order.discountCents, 0);
}

export function syncRewards(db: Db, userId: string) {
  const earned = Math.floor(paidGoodsCents(db, userId) / GIFT_CENTS);
  const mine = db.rewards.filter((reward) => reward.userId === userId);
  const assigned = mine.filter((reward) => reward.status === "assigned");
  const pending = mine.filter((reward) => reward.status === "pending");
  const keepPending = Math.max(0, earned - assigned.length);
  const drop = new Set(pending.slice(keepPending).map((reward) => reward.id));
  db.rewards = db.rewards.filter((reward) => !drop.has(reward.id));
  const current = db.rewards.filter((reward) => reward.userId === userId).length;
  for (let sequence = current + 1; sequence <= earned; sequence++) {
    db.rewards.push({
      id: `gif_${randomBytes(4).toString("hex")}`,
      userId,
      sequence,
      status: "pending",
      productId: null,
      createdAt: new Date().toISOString(),
    });
  }
}
