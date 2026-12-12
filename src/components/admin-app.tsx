"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminLogin, assignReward, inviteAdmin, logout, saveProduct, setOrderStatus } from "@/lib/actions";
import { Money } from "@/components/money";
import type { Role } from "@/lib/db";
import type { Locale } from "@/lib/locale";
import { t, type MsgKey } from "@/lib/messages";

const roleKey: Record<Role, MsgKey> = {
  owner: "owner",
  catalog: "catalog",
  orders: "ordersRole",
  rewards: "rewardsRole",
  viewer: "viewer",
};

export type AdminView = {
  role: Role;
  name: string;
  products: {
    id: string;
    price: string;
    stock: number;
    name: Record<Locale, string>;
    description: Record<Locale, string>;
  }[];
  orders: {
    id: string;
    status: "paid" | "shipped" | "cancelled";
    totalCents: number;
    customer: string;
    summary: string;
    when: string;
  }[];
  rewards: {
    id: string;
    sequence: number;
    status: "pending" | "assigned";
    customer: string;
    productName: string;
  }[];
  gifts: { id: string; name: string }[];
  team: { name: string; email: string; role: Role; locale: Locale }[];
  audit: { at: string; action: string; detail: string }[];
};

const field = "mt-1 w-full rounded-2xl bg-white px-3 py-2 text-sm ring-1 ring-ink/10";

function ProductEditor({
  locale,
  product,
  canEdit,
}: {
  locale: Locale;
  product: AdminView["products"][number];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [price, setPrice] = useState(product.price);
  const [stock, setStock] = useState(String(product.stock));
  const [namePt, setNamePt] = useState(product.name.pt);
  const [nameFa, setNameFa] = useState(product.name.fa);
  const [nameEn, setNameEn] = useState(product.name.en);
  const [descriptionPt, setDescriptionPt] = useState(product.description.pt);
  const [descriptionFa, setDescriptionFa] = useState(product.description.fa);
  const [descriptionEn, setDescriptionEn] = useState(product.description.en);
  const [note, setNote] = useState("");

  async function save() {
    const result = await saveProduct({
      id: product.id,
      price,
      stock,
      namePt,
      nameFa,
      nameEn,
      descriptionPt,
      descriptionFa,
      descriptionEn,
    });
    setNote(result.ok ? t(locale, "saved") : t(locale, "unauthorized"));
    if (result.ok) router.refresh();
  }

  return (
    <details className="rounded-2xl bg-white p-3">
      <summary className="cursor-pointer font-semibold">
        {product.name[locale]} · <bdi dir="ltr">R$ {product.price}</bdi>
      </summary>
      <div className="mt-3 grid gap-2">
        <label className="text-sm">
          {t(locale, "price")}
          <input dir="ltr" className={field} value={price} disabled={!canEdit} onChange={(event) => setPrice(event.target.value)} />
        </label>
        <label className="text-sm">
          {t(locale, "stock")}
          <input dir="ltr" className={field} value={stock} disabled={!canEdit} onChange={(event) => setStock(event.target.value)} />
        </label>
        {(["pt", "fa", "en"] as const).map((lang) => (
          <div key={lang} className="grid gap-2">
            <label className="text-sm">
              {t(locale, "products")} {lang}
              <input
                dir={lang === "fa" ? "rtl" : "ltr"}
                className={field}
                value={lang === "pt" ? namePt : lang === "fa" ? nameFa : nameEn}
                disabled={!canEdit}
                onChange={(event) => {
                  const value = event.target.value;
                  if (lang === "pt") setNamePt(value);
                  else if (lang === "fa") setNameFa(value);
                  else setNameEn(value);
                }}
              />
            </label>
            <label className="text-sm">
              {t(locale, "description")} {lang}
              <textarea
                dir={lang === "fa" ? "rtl" : "ltr"}
                className={field}
                rows={2}
                value={lang === "pt" ? descriptionPt : lang === "fa" ? descriptionFa : descriptionEn}
                disabled={!canEdit}
                onChange={(event) => {
                  const value = event.target.value;
                  if (lang === "pt") setDescriptionPt(value);
                  else if (lang === "fa") setDescriptionFa(value);
                  else setDescriptionEn(value);
                }}
              />
            </label>
          </div>
        ))}
        {canEdit ? (
          <button type="button" onClick={save} className="rounded-full bg-pitanga px-4 py-2 text-sm font-semibold text-ivory">
            {t(locale, "save")}
          </button>
        ) : null}
        {note ? <p className="text-sm text-mata">{note}</p> : null}
      </div>
    </details>
  );
}

export function AdminApp({ locale, view }: { locale: Locale; view: AdminView | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"products" | "orders" | "rewards" | "team">("products");
  const [giftChoice, setGiftChoice] = useState<Record<string, string>>({});
  const [invite, setInvite] = useState({ name: "", email: "", password: "", role: "catalog", locale: "pt" });

  if (!view) {
    return (
      <div className="px-4">
        <h1 className="text-3xl text-mata">{t(locale, "loginTitle")}</h1>
        <p className="mt-3 text-sm text-ink/70">{t(locale, "demoHint")}</p>
        <form
          className="mt-4 space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            const result = await adminLogin(email, password);
            if (!result.ok) {
              setError(t(locale, "badLogin"));
              return;
            }
            router.push(`/${result.locale}/admin`);
            router.refresh();
          }}
        >
          <label className="block text-sm">
            {t(locale, "email")}
            <input dir="ltr" className={field} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" />
          </label>
          <label className="block text-sm">
            {t(locale, "password")}
            <input dir="ltr" type="password" className={field} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
          </label>
          {error ? <p className="text-sm text-pitanga">{error}</p> : null}
          <button className="w-full rounded-full bg-pitanga px-4 py-3 font-semibold text-ivory">{t(locale, "enter")}</button>
        </form>
      </div>
    );
  }

  const tabs = (
    [
      ["products", view.role === "owner" || view.role === "viewer" || view.role === "catalog"],
      ["orders", view.role === "owner" || view.role === "viewer" || view.role === "orders"],
      ["rewards", view.role === "owner" || view.role === "viewer" || view.role === "rewards"],
      ["team", view.role === "owner" || view.role === "viewer"],
    ] as const
  ).filter((entry) => entry[1]);
  const current = tabs.some((entry) => entry[0] === tab) ? tab : tabs[0][0];
  const canCatalog = view.role === "owner" || view.role === "catalog";
  const canOrders = view.role === "owner" || view.role === "orders";
  const canRewards = view.role === "owner" || view.role === "rewards";

  return (
    <div className="px-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl text-mata">{t(locale, "admin")}</h1>
          <p className="text-sm text-ink/70">
            {view.name} · {t(locale, roleKey[view.role])}
          </p>
        </div>
        <button
          type="button"
          className="text-sm font-semibold text-mata"
          onClick={async () => {
            await logout();
            router.refresh();
          }}
        >
          {t(locale, "logout")}
        </button>
      </div>
      {view.role === "viewer" ? <p className="mt-3 text-sm">{t(locale, "onlyView")}</p> : null}
      <div className="mt-4 flex gap-2 overflow-x-auto">
        {tabs.map(([id]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-3 py-2 text-sm ${current === id ? "bg-mata text-ivory" : "bg-white"}`}
          >
            {t(locale, id === "products" ? "products" : id === "orders" ? "orders" : id === "rewards" ? "rewards" : "team")}
          </button>
        ))}
      </div>

      {current === "products" ? (
        <div className="mt-4 space-y-3">
          {view.products.map((product) => (
            <ProductEditor
              key={`${product.id}-${product.price}-${product.stock}-${product.name.pt}-${product.description.pt}`}
              locale={locale}
              product={product}
              canEdit={canCatalog}
            />
          ))}
        </div>
      ) : null}

      {current === "orders" ? (
        <div className="mt-4 space-y-3">
          {view.orders.length === 0 ? <p>{t(locale, "emptyOrders")}</p> : null}
          {view.orders.map((order) => (
            <article key={order.id} className="rounded-2xl bg-white p-3 text-sm">
              <p className="font-semibold">
                <bdi dir="ltr">{order.id}</bdi> · {t(locale, order.status)}
              </p>
              <p>{order.customer}</p>
              <p>{order.summary}</p>
              <p>
                <Money cents={order.totalCents} /> · <bdi dir="ltr">{order.when}</bdi>
              </p>
              {canOrders && order.status !== "cancelled" ? (
                <div className="mt-2 flex gap-2">
                  {order.status === "paid" ? (
                    <button type="button" className="rounded-full bg-mata px-3 py-2 text-ivory" onClick={async () => { await setOrderStatus(order.id, "shipped"); router.refresh(); }}>
                      {t(locale, "markShipped")}
                    </button>
                  ) : null}
                  <button type="button" className="rounded-full bg-white px-3 py-2 ring-1 ring-ink/15" onClick={async () => { await setOrderStatus(order.id, "cancelled"); router.refresh(); }}>
                    {t(locale, "markCancelled")}
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {current === "rewards" ? (
        <div className="mt-4 space-y-3">
          {view.rewards.length === 0 ? <p>{t(locale, "emptyRewards")}</p> : null}
          {view.rewards.map((reward) => (
            <article key={reward.id} className="rounded-2xl bg-white p-3 text-sm">
              <p className="font-semibold">
                {t(locale, "rewards")} <bdi dir="ltr">{reward.sequence}</bdi>
              </p>
              <p>
                {reward.customer}
                {reward.productName ? ` · ${reward.productName}` : ""}
              </p>
              <p>{reward.status === "pending" ? t(locale, "pendingGift", { n: String(reward.sequence) }) : t(locale, "assignedGift", { n: String(reward.sequence), name: reward.productName })}</p>
              {canRewards && reward.status === "pending" ? (
                <div className="mt-2 flex gap-2">
                  <select
                    className="flex-1 rounded-2xl bg-sand px-2 py-2"
                    value={giftChoice[reward.id] ?? view.gifts[0]?.id ?? ""}
                    onChange={(event) => setGiftChoice((prev) => ({ ...prev, [reward.id]: event.target.value }))}
                  >
                    {view.gifts.map((gift) => (
                      <option key={gift.id} value={gift.id}>
                        {gift.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="rounded-full bg-pitanga px-3 py-2 text-ivory"
                    onClick={async () => {
                      const productId = giftChoice[reward.id] ?? view.gifts[0]?.id;
                      if (!productId) return;
                      await assignReward(reward.id, productId);
                      router.refresh();
                    }}
                  >
                    {t(locale, "assign")}
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {current === "team" ? (
        <div className="mt-4 space-y-3">
          {view.team.map((admin) => (
            <p key={admin.email} className="text-sm">
              {admin.name} · <bdi dir="ltr">{admin.email}</bdi> · {t(locale, roleKey[admin.role])} · {admin.locale}
            </p>
          ))}
          {view.role === "owner" ? (
            <form
              className="grid gap-2 rounded-2xl bg-white p-3"
              onSubmit={async (event) => {
                event.preventDefault();
                await inviteAdmin({
                  name: invite.name,
                  email: invite.email,
                  password: invite.password,
                  role: invite.role as Role,
                  locale: invite.locale,
                });
                setInvite({ name: "", email: "", password: "", role: "catalog", locale: "pt" });
                router.refresh();
              }}
            >
              <input className={field} placeholder={t(locale, "firstName")} value={invite.name} onChange={(event) => setInvite({ ...invite, name: event.target.value })} />
              <input dir="ltr" className={field} placeholder={t(locale, "email")} value={invite.email} onChange={(event) => setInvite({ ...invite, email: event.target.value })} />
              <input dir="ltr" className={field} placeholder={t(locale, "password")} value={invite.password} onChange={(event) => setInvite({ ...invite, password: event.target.value })} />
              <select className={field} value={invite.role} onChange={(event) => setInvite({ ...invite, role: event.target.value })}>
                <option value="catalog">{t(locale, "catalog")}</option>
                <option value="orders">{t(locale, "ordersRole")}</option>
                <option value="rewards">{t(locale, "rewardsRole")}</option>
                <option value="viewer">{t(locale, "viewer")}</option>
              </select>
              <select className={field} value={invite.locale} onChange={(event) => setInvite({ ...invite, locale: event.target.value })}>
                <option value="pt">PT</option>
                <option value="fa">FA</option>
                <option value="en">EN</option>
              </select>
              <button className="rounded-full bg-mata px-4 py-2 text-sm font-semibold text-ivory">{t(locale, "invite")}</button>
            </form>
          ) : null}
          {view.role === "owner" && view.audit.length > 0 ? (
            <ul className="space-y-1 text-xs text-ink/70">
              {view.audit.map((item, index) => (
                <li key={`${item.at}-${index}`}>
                  <bdi dir="ltr">{item.at.replace("T", " ").slice(0, 16)}</bdi> · {item.action} · {item.detail}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
