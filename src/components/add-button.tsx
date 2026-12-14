"use client";

import Link from "next/link";
import { useCart } from "@/components/cart";
import type { Locale } from "@/lib/locale";
import { t } from "@/lib/messages";

export function AddButton({ id, stock, locale }: { id: string; stock: number; locale: Locale }) {
  const cart = useCart();
  const qty = cart.items.find((item) => item.id === id)?.qty ?? 0;

  if (stock <= 0) {
    return <p className="mt-3 text-sm font-semibold text-ink/50">{t(locale, "out")}</p>;
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => cart.add(id, stock)}
        className="w-full rounded-full bg-pitanga px-4 py-3 text-sm font-semibold text-ivory"
      >
        {qty > 0 ? `${t(locale, "added")} (${qty})` : t(locale, "add")}
      </button>
      {qty > 0 ? (
        <Link href={`/${locale}/pagamento`} className="mt-2 block text-center text-sm font-semibold text-mata">
          {t(locale, "payNow")}
        </Link>
      ) : null}
    </div>
  );
}
