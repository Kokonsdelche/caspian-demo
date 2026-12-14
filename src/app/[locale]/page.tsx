import { notFound } from "next/navigation";
import { HomeBanner } from "@/components/home-banner";
import { ProductCard } from "@/components/product-card";
import { copyOf } from "@/lib/catalog";
import { getProducts } from "@/lib/db";
import type { Category } from "@/lib/catalog";
import { isLocale } from "@/lib/locale";
import { t } from "@/lib/messages";

const bannerIds = ["pitanga-bar", "buriti-bar", "creme-dia", "splash-ela"];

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
  const catalog = getProducts();
  const products = catalog.filter((product) => selected === "all" || product.category === (selected as Category));
  const slides = bannerIds
    .map((id) => catalog.find((product) => product.id === id))
    .filter((product) => product != null)
    .map((product) => ({
      href: `/${locale}/p/${product.id}`,
      title: copyOf(product, locale).name,
      tone: product.tone,
      ink: product.ink,
      kind: product.art,
    }));

  return (
    <div>
      <div dir="ltr" className="flex items-start gap-3 px-3 pt-3">
        <HomeBanner slides={slides} />
        <div dir={locale === "fa" ? "rtl" : "ltr"} className="flex w-[7.25rem] shrink-0 flex-col items-end text-end">
          <img src="/brand/selo.png" alt="Caspian" className="w-full" />
          <h1 className="mt-2 text-base leading-tight text-mata">{t(locale, "heroTitle")}</h1>
          <p className="mt-1 text-[11px] leading-snug text-ink/75">{t(locale, "heroText")}</p>
        </div>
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
