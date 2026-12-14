"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart, useHydrated } from "@/components/cart";
import { Line, Money } from "@/components/money";
import { digits, FREE_SHIP_CENTS, GIFT_CENTS, quote } from "@/lib/format";
import type { Locale } from "@/lib/locale";
import { t } from "@/lib/messages";

export type CartProduct = {
  id: string;
  name: string;
  priceCents: number;
  stock: number;
};

export function CartView({
  locale,
  products,
  balance,
}: {
  locale: Locale;
  products: CartProduct[];
  balance: number;
}) {
  const cart = useCart();
  const ready = useHydrated();
  const lines = cart.items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return product ? { ...product, qty: Math.min(item.qty, Math.max(product.stock, 0)) } : null;
    })
    .filter((line): line is CartProduct & { qty: number } => Boolean(line && line.qty > 0));

  const merchandise = lines.reduce((sum, line) => sum + line.priceCents * line.qty, 0);
  const priced = quote(merchandise, "pix");
  const after = balance + priced.netCents;
  const opensGift = Math.floor(after / GIFT_CENTS) > Math.floor(balance / GIFT_CENTS);
  const shipGap = Math.max(0, FREE_SHIP_CENTS - priced.netCents);
  const giftGap = GIFT_CENTS - (after % GIFT_CENTS || GIFT_CENTS);

  if (!ready) {
    return (
      <div className="px-4">
        <h1 className="text-3xl text-mata">{t(locale, "cart")}</h1>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="px-4">
        <h1 className="text-3xl text-mata">{t(locale, "cart")}</h1>
        <p className="mt-3">{t(locale, "emptyCart")}</p>
        <Link href={`/${locale}`} className="mt-6 inline-block font-semibold text-mata">
          {t(locale, "continueShop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4">
      <h1 className="text-3xl text-mata">{t(locale, "cart")}</h1>
      <ul className="mt-4 divide-y divide-ink/10">
        {lines.map((line) => (
          <li key={line.id} className="flex items-center justify-between gap-3 py-3">
            <div>
              <p className="font-semibold">{line.name}</p>
              <p className="text-sm">
                <Money cents={line.priceCents} />
              </p>
              <button type="button" className="mt-1 text-sm text-ink/60 underline" onClick={() => cart.remove(line.id)}>
                {t(locale, "remove")}
              </button>
            </div>
            <QtyField
              qty={line.qty}
              stock={line.stock}
              label={t(locale, "qty")}
              onCommit={(next) => cart.setQty(line.id, next, line.stock)}
            />
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>{t(locale, "subtotal")}</dt>
          <dd>
            <Money cents={merchandise} />
          </dd>
        </div>
        <div className="flex justify-between">
          <dt>{t(locale, "pixOff")}</dt>
          <dd>
            <Money cents={priced.discountCents} />
          </dd>
        </div>
        <div className="flex justify-between">
          <dt>{t(locale, "shipping")}</dt>
          <dd>{priced.shippingCents === 0 ? t(locale, "free") : <Money cents={priced.shippingCents} />}</dd>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <dt>{t(locale, "total")}</dt>
          <dd>
            <Money cents={priced.totalCents} />
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-ink/80">
        {shipGap === 0 ? t(locale, "shipOk") : <Line locale={locale} k="shipLeft" cents={shipGap} />}
      </p>
      <p className="text-sm text-ink/80">
        {opensGift ? t(locale, "giftNow") : <Line locale={locale} k="giftLeft" cents={giftGap} />}
      </p>
      <Link href={`/${locale}/pagamento`} className="mt-5 block rounded-full bg-pitanga px-4 py-3 text-center font-semibold text-ivory">
        {t(locale, "toCheckout")}
      </Link>
    </div>
  );
}

function QtyField({
  qty,
  stock,
  label,
  onCommit,
}: {
  qty: number;
  stock: number;
  label: string;
  onCommit: (qty: number) => void;
}) {
  const [draft, setDraft] = useState(String(qty));
  useEffect(() => {
    setDraft(String(qty));
  }, [qty]);

  function commit(raw: string) {
    const parsed = digits(raw);
    if (!parsed) {
      setDraft(String(qty));
      return;
    }
    onCommit(Number(parsed));
  }

  return (
    <label className="text-sm">
      {label}
      <input
        dir="ltr"
        inputMode="numeric"
        className="mt-1 w-16 rounded-xl bg-white px-2 py-2 text-center ring-1 ring-ink/10"
        value={draft}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const parsed = digits(next);
          if (parsed && Number(parsed) > 0 && Number(parsed) <= stock) onCommit(Number(parsed));
        }}
        onBlur={() => commit(draft)}
      />
    </label>
  );
}
