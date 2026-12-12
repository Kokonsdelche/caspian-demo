import Link from "next/link";
import { notFound } from "next/navigation";
import { logout } from "@/lib/actions";
import { Line, Money } from "@/components/money";
import { getProduct, paidGoodsCents, readDb } from "@/lib/db";
import { GIFT_CENTS } from "@/lib/format";
import { isLocale } from "@/lib/locale";
import { t } from "@/lib/messages";
import { currentSession } from "@/lib/session";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const session = await currentSession();

  if (!session || session.kind !== "customer") {
    return (
      <div className="px-4">
        <h1 className="text-3xl text-mata">{t(locale, "room")}</h1>
        <p className="mt-3">{t(locale, "roomLead")}</p>
        <Link href={`/${locale}/sacola`} className="mt-4 inline-block font-semibold text-mata">
          {t(locale, "cart")}
        </Link>
      </div>
    );
  }

  const db = readDb();
  const user = session.user;
  const paid = paidGoodsCents(db, user.id);
  const rewards = db.rewards.filter((reward) => reward.userId === user.id);
  const orders = db.orders.filter((order) => order.userId === user.id);

  return (
    <div className="px-4">
      <h1 className="text-3xl text-mata">{t(locale, "hello", { name: user.firstName })}</h1>
      <p className="mt-2 text-ink/80">{t(locale, "roomLead")}</p>
      <p className="mt-4 text-lg font-semibold">
        {t(locale, "balance")}: <Line locale={locale} k="progress" cents={paid % GIFT_CENTS} />
      </p>
      <section className="mt-6">
        <h2 className="text-xl">{t(locale, "room")}</h2>
        {rewards.length === 0 ? <p className="mt-2 text-sm">{t(locale, "noGiftYet")}</p> : null}
        <ul className="mt-2 space-y-2 text-sm">
          {rewards.map((reward) => {
            const product = reward.productId ? getProduct(reward.productId) : null;
            const name = product?.i18n[locale].name ?? "";
            return (
              <li key={reward.id} className="rounded-2xl bg-white px-4 py-3">
                {reward.status === "pending"
                  ? t(locale, "pendingGift", { n: String(reward.sequence) })
                  : t(locale, "assignedGift", { n: String(reward.sequence), name })}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="text-xl">{t(locale, "myOrders")}</h2>
        {orders.length === 0 ? <p className="mt-2 text-sm">{t(locale, "emptyOrders")}</p> : null}
        <ul className="mt-2 space-y-2 text-sm">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl bg-white px-4 py-3">
              <bdi dir="ltr">{order.id}</bdi> · {t(locale, order.status)} · <Money cents={order.totalCents} />
            </li>
          ))}
        </ul>
      </section>
      <form action={logout} className="mt-6">
        <button className="text-sm font-semibold text-mata">{t(locale, "logout")}</button>
      </form>
    </div>
  );
}
