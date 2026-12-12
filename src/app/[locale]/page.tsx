import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { getProducts } from "@/lib/db";
import type { Category } from "@/lib/catalog";
import { isLocale } from "@/lib/locale";
import { t } from "@/lib/messages";

const categories = ["all", "soap", "day", "night", "she", "he"] as const;

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ c?: string }>;
}) {
  const { locale: raw } = await params;
  const { c } = await searchParams;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const selected = categories.includes(c as (typeof categories)[number]) ? (c as (typeof categories)[number]) : "all";
  const products = getProducts().filter((product) => selected === "all" || product.category === (selected as Category));

  return (
    <div>
      <div className="px-4 pt-2 text-center">
        <img src="/brand/selo.png" alt="" className="mx-auto w-[46%] max-w-52" />
        <h1 className="mt-4 text-3xl leading-tight text-mata">{t(locale, "heroTitle")}</h1>
        <p className="mx-auto mt-2 max-w-md text-ink/80">{t(locale, "heroText")}</p>
      </div>
      <div className="mt-5 flex gap-2 overflow-x-auto px-4 pb-1">
        {categories.map((category) => {
          const active = category === selected;
          const href = category === "all" ? `/${locale}` : `/${locale}?c=${category}`;
          return (
            <a
              key={category}
              href={href}
              className={`shrink-0 rounded-full px-3 py-2 text-sm ${active ? "bg-mata text-ivory" : "bg-white text-ink"}`}
            >
              {t(locale, category)}
            </a>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 px-4 md:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} />
        ))}
      </div>
    </div>
  );
}
