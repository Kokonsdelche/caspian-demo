import { notFound } from "next/navigation";
import { CartProvider } from "@/components/cart";
import { LocaleRoot } from "@/components/locale-root";
import { Shell } from "@/components/shell";
import { isLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <CartProvider>
      <LocaleRoot locale={locale} />
      <Shell locale={locale}>{children}</Shell>
    </CartProvider>
  );
}
