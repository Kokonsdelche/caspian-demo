"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useCart } from "@/components/cart";
import type { Locale } from "@/lib/locale";
import { LOCALES } from "@/lib/locale";
import { t } from "@/lib/messages";

function cookieSnapshot() {
  return localStorage.getItem("caspian_cookie") ?? "";
}

function CookieBar({ locale }: { locale: Locale }) {
  const choice = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("caspian-cookie", onStoreChange);
      return () => window.removeEventListener("caspian-cookie", onStoreChange);
    },
    cookieSnapshot,
    () => "pending",
  );

  if (choice !== "") return null;

  function choose(value: "accept" | "reject") {
    localStorage.setItem("caspian_cookie", value);
    window.dispatchEvent(new Event("caspian-cookie"));
  }

  return (
    <div className="border-t border-gold/40 bg-ivory px-4 py-3 pl-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">{t(locale, "cookieLead")}</p>
        <div className="flex gap-2">
          <button type="button" className="rounded-full bg-mata px-4 py-2 text-sm text-ivory" onClick={() => choose("accept")}>
            {t(locale, "cookieAccept")}
          </button>
          <button type="button" className="rounded-full bg-white px-4 py-2 text-sm ring-1 ring-ink/15" onClick={() => choose("reject")}>
            {t(locale, "cookieReject")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();

  function chooseLocale(next: Locale) {
    document.cookie = `caspian_locale=${next};path=/;max-age=31536000;samesite=lax`;
    const parts = pathname.split("/");
    parts[1] = next;
    router.push(parts.join("/") || `/${next}`);
  }

  const onPayPath = pathname.includes("/pagamento") || pathname.includes("/admin");
  const showPay = count > 0 && !onPayPath;

  return (
    <div className={`mx-auto min-h-screen max-w-5xl ${showPay ? "pb-44" : "pb-28"}`}>
      <p className="bg-mata px-4 py-2 text-center text-sm text-ivory">{t(locale, "experimental")}</p>
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <Link href={`/${locale}`} className="shrink-0">
          <img src="/brand/cabecalho.png" alt="Caspian" className="h-14 w-auto" />
        </Link>
        <div className="flex items-center gap-3 text-sm font-semibold">
          <div className="flex gap-1">
            {LOCALES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseLocale(item)}
                className={`rounded-full px-2 py-1 uppercase ${item === locale ? "bg-mata text-ivory" : "text-ink/70"}`}
                lang={item === "pt" ? "pt-BR" : item}
              >
                {item}
              </button>
            ))}
          </div>
          <Link href={`/${locale}/sacola`} className="whitespace-nowrap">
            {t(locale, "cart")} <bdi dir="ltr">({count})</bdi>
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-12 space-y-2 px-4 text-sm text-ink/70">
        <p>{t(locale, "days7")}</p>
        <p>{t(locale, "sample")}</p>
        <p>{t(locale, "cnpj")}</p>
        <div className="flex flex-wrap gap-4 pt-2 font-semibold text-mata">
          <Link href={`/${locale}/conta`}>{t(locale, "account")}</Link>
          <Link href={`/${locale}/privacidade`}>{t(locale, "privacy")}</Link>
          <Link href={`/${locale}/admin`}>{t(locale, "admin")}</Link>
        </div>
      </footer>
      <div className="fixed inset-x-0 bottom-0 z-20">
        {showPay ? (
          <div className="border-t border-gold/40 bg-ivory px-4 py-3 pl-16">
            <Link
              href={`/${locale}/pagamento`}
              className="mx-auto flex max-w-5xl items-center justify-between rounded-full bg-pitanga px-5 py-3 font-semibold text-ivory"
            >
              <span>{t(locale, "payNow")}</span>
              <bdi dir="ltr">{count}</bdi>
            </Link>
          </div>
        ) : null}
        <CookieBar locale={locale} />
      </div>
    </div>
  );
}
