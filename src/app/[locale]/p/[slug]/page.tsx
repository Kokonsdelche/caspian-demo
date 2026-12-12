import Link from "next/link";
import { notFound } from "next/navigation";
import { AddButton } from "@/components/add-button";
import { Line, Money } from "@/components/money";
import { ProductArt } from "@/components/product-art";
import { ProductCard } from "@/components/product-card";
import { copyOf } from "@/lib/catalog";
import { getProducts } from "@/lib/db";
import { PIX_RATE } from "@/lib/format";
import { isLocale } from "@/lib/locale";
import { t } from "@/lib/messages";

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const products = getProducts();
  const product = products.find((item) => item.id === slug);
  if (!product) notFound();
  const copy = copyOf(product, locale);
  const pix = product.priceCents - Math.round(product.priceCents * PIX_RATE);
  const related = products.filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <article className="px-4">
      <Link href={`/${locale}`} className="text-sm font-semibold text-mata">
        {t(locale, "back")}
      </Link>
      <div className="mt-3 aspect-[4/5] overflow-hidden">
        <ProductArt tone={product.tone} ink={product.ink} kind={product.art} label={copy.name} />
      </div>
      <p className="mt-3 text-xs font-semibold text-gold">{t(locale, product.category)}</p>
      <h1 className="text-3xl text-mata">{copy.name}</h1>
      <p className="mt-2 text-ink/80">{copy.description}</p>
      <p className="mt-3 text-xl font-semibold">
        <Money cents={product.priceCents} />
      </p>
      <p className="text-sm text-ink/70">
        <Line locale={locale} k="pix" cents={pix} />
      </p>
      <p className="text-sm text-ink/70">
        <Line locale={locale} k="installments" cents={Math.ceil(product.priceCents / 3)} />
      </p>
      <AddButton id={product.id} stock={product.stock} locale={locale} />
      <section className="mt-6 space-y-3 text-sm">
        <p className="text-xs text-ink/60">{t(locale, "sample")}</p>
        <h2 className="text-lg">{t(locale, "ingredients")}</h2>
        <p>{copy.ingredients}</p>
        <h2 className="text-lg">{t(locale, "inci")}</h2>
        <p dir="ltr" className="text-start">
          {copy.inci}
        </p>
        <h2 className="text-lg">{t(locale, "how")}</h2>
        <p>{copy.how}</p>
      </section>
      <section className="mt-8">
        <h2 className="text-xl text-mata">{t(locale, "ritual")}</h2>
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} locale={locale} />
          ))}
        </div>
      </section>
    </article>
  );
}
