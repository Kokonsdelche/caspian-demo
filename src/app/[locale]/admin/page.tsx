import { notFound } from "next/navigation";
import { AdminApp, type AdminView } from "@/components/admin-app";
import { copyOf } from "@/lib/catalog";
import { getProducts, readDb } from "@/lib/db";
import { isLocale } from "@/lib/locale";
import { currentSession } from "@/lib/session";

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const session = await currentSession();

  if (!session || session.kind !== "admin") {
    return <AdminApp locale={locale} view={null} />;
  }

  const db = readDb();
  const products = getProducts();
  const gifts = [...products.filter((product) => product.gift), ...products.filter((product) => !product.gift)];
  const view: AdminView = {
    role: session.admin.role,
    name: session.admin.name,
    products: products.map((product) => ({
      id: product.id,
      price: (product.priceCents / 100).toFixed(2).replace(".", ","),
      stock: product.stock,
      name: { pt: product.i18n.pt.name, fa: product.i18n.fa.name, en: product.i18n.en.name },
      description: {
        pt: product.i18n.pt.description,
        fa: product.i18n.fa.description,
        en: product.i18n.en.description,
      },
    })),
    orders: db.orders.map((order) => {
      const customer = db.users.find((user) => user.id === order.userId);
      return {
        id: order.id,
        status: order.status,
        totalCents: order.totalCents,
        customer: customer ? `${customer.firstName} ${customer.lastName}` : order.userId,
        summary: order.items.map((item) => `${item.qty}× ${item.namePt}`).join(", "),
        when: new Date(order.createdAt).toLocaleString("pt-BR"),
      };
    }),
    rewards: db.rewards.map((reward) => {
      const customer = db.users.find((user) => user.id === reward.userId);
      const product = reward.productId ? products.find((item) => item.id === reward.productId) : null;
      return {
        id: reward.id,
        sequence: reward.sequence,
        status: reward.status,
        customer: customer ? `${customer.firstName} ${customer.lastName}` : reward.userId,
        productName: product ? copyOf(product, locale).name : "",
      };
    }),
    gifts: gifts.map((product) => ({ id: product.id, name: copyOf(product, locale).name })),
    team: db.admins.map((admin) => ({
      name: admin.name,
      email: admin.email,
      role: admin.role,
      locale: admin.locale,
    })),
    audit: db.audit.map((item) => ({ at: item.at, action: item.action, detail: item.detail })),
  };

  return <AdminApp locale={locale} view={view} />;
}
