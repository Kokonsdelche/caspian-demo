import Link from "next/link";
import { AddButton } from "@/components/add-button";
import { Line, Money } from "@/components/money";
import { ProductArt } from "@/components/product-art";
import type { Product } from "@/lib/catalog";
import { copyOf } from "@/lib/catalog";
import { PIX_RATE } from "@/lib/format";
import type { Locale } from "@/lib/locale";
import { t } from "@/lib/messages";

export function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const copy = copyOf(product, locale);
  const pix = product.priceCents - Math.round(product.priceCents * PIX_RATE);

  return (
    <article>
      <Link href={`/${locale}/p/${product.id}`} className="block">
        <div className="aspect-[4/5] overflow-hidden">
          <ProductArt tone={product.tone} ink={product.ink} kind={product.art} label={copy.name} />
        </div>
        <p className="mt-2 text-xs font-semibold text-gold">{t(locale, product.category)}</p>
        <h2 className="text-lg leading-snug">{copy.name}</h2>
      </Link>
      <p className="mt-1 text-base font-semibold">
        <Money cents={product.priceCents} />
      </p>
      <p className="text-sm text-ink/70">
        <Line locale={locale} k="pix" cents={pix} />
      </p>
      <AddButton id={product.id} stock={product.stock} locale={locale} />
    </article>
  );
}
