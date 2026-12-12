import { notFound } from "next/navigation";
import { CheckoutForm, type CheckoutUser } from "@/components/checkout-form";
import { copyOf } from "@/lib/catalog";
import { getProducts } from "@/lib/db";
import { isLocale } from "@/lib/locale";
import { currentSession } from "@/lib/session";

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const session = await currentSession();
  const user: CheckoutUser | null =
    session?.kind === "customer"
      ? {
          firstName: session.user.firstName,
          lastName: session.user.lastName,
          phone: session.user.phone,
          cpf: session.user.cpf,
          cep: session.user.cep,
          street: session.user.street,
          number: session.user.number,
          complement: session.user.complement,
          district: session.user.district,
          city: session.user.city,
          state: session.user.state || "SP",
        }
      : null;
  const products = getProducts().map((product) => ({
    id: product.id,
    name: copyOf(product, locale).name,
    priceCents: product.priceCents,
    stock: product.stock,
  }));

  return <CheckoutForm locale={locale} products={products} user={user} />;
}
