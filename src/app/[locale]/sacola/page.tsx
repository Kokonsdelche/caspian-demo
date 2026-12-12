import { notFound } from "next/navigation";
import { CartView } from "@/components/cart-view";
import { copyOf } from "@/lib/catalog";
import { getProducts, paidGoodsCents, readDb } from "@/lib/db";
import { isLocale } from "@/lib/locale";
import { currentSession } from "@/lib/session";

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const session = await currentSession();
  const balance = session?.kind === "customer" ? paidGoodsCents(readDb(), session.user.id) : 0;
  const products = getProducts().map((product) => ({
    id: product.id,
    name: copyOf(product, locale).name,
    priceCents: product.priceCents,
    stock: product.stock,
  }));

  return <CartView locale={locale} products={products} balance={balance} />;
}
