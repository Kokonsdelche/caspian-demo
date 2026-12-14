"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { placeOrder, requestOtp, verifyOtp, type ActionError } from "@/lib/actions";
import { useCart, useHydrated } from "@/components/cart";
import type { CartProduct } from "@/components/cart-view";
import { Line, Money } from "@/components/money";
import { addressComplete, digits, GIFT_CENTS, quote, validCpf } from "@/lib/format";
import type { Locale } from "@/lib/locale";
import { t, type MsgKey } from "@/lib/messages";

const errorKey: Record<ActionError, MsgKey> = {
  invalid_phone: "invalidPhone",
  need_name: "needName",
  too_many: "tooMany",
  bad_code: "badCode",
  invalid_cpf: "invalidCpf",
  need_address: "needAddress",
  empty_cart: "emptyCart",
  out_of_stock: "outOfStock",
  unauthorized: "unauthorized",
  bad_login: "badLogin",
  forbidden: "unauthorized",
};

export type CheckoutUser = {
  firstName: string;
  lastName: string;
  phone: string;
  cpf: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
};

const field = "mt-1 w-full rounded-2xl bg-white px-4 py-3 outline-none ring-1 ring-ink/10 focus:ring-mata";

export function CheckoutForm({
  locale,
  products,
  user,
}: {
  locale: Locale;
  products: CartProduct[];
  user: CheckoutUser | null;
}) {
  const cart = useCart();
  const ready = useHydrated();
  const router = useRouter();
  const [step, setStep] = useState<"who" | "code" | "address" | "pay" | "done">(openingStep(user));
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [cpf, setCpf] = useState(user?.cpf ?? "");
  const [cep, setCep] = useState(user?.cep ?? "");
  const [street, setStreet] = useState(user?.street ?? "");
  const [number, setNumber] = useState(user?.number ?? "");
  const [complement, setComplement] = useState(user?.complement ?? "");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [state, setState] = useState(user?.state ?? "SP");
  const [marketing, setMarketing] = useState(false);
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [balance, setBalance] = useState(0);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const lines = cart.items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      if (!product) return null;
      const qty = Math.min(item.qty, Math.max(product.stock, 0));
      return qty > 0 ? { ...product, qty } : null;
    })
    .filter((line): line is CartProduct & { qty: number } => Boolean(line));
  const merchandise = lines.reduce((sum, line) => sum + line.priceCents * line.qty, 0);
  const priced = quote(merchandise, method);

  async function lookupCep(value: string) {
    setCep(value);
    const postal = digits(value);
    if (postal.length !== 8) return;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${postal}/json/`);
      const data = (await response.json()) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      };
      if (data.erro) return;
      if (data.logradouro) setStreet(data.logradouro);
      if (data.bairro) setDistrict(data.bairro);
      if (data.localidade) setCity(data.localidade);
      if (data.uf) setState(data.uf);
    } catch {
      return;
    }
  }

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "center" });
  }, [error]);

  function addressReady() {
    if (!validCpf(cpf)) {
      setError(t(locale, "invalidCpf"));
      return false;
    }
    const postal = digits(cep);
    if (postal.length !== 8 || !street.trim() || !number.trim() || !district.trim() || !city.trim() || state.trim().length < 2) {
      setError(t(locale, "needAddress"));
      return false;
    }
    setError("");
    return true;
  }

  async function sendCode() {
    setBusy(true);
    setError("");
    try {
      const result = await requestOtp({ phone, firstName, lastName });
      if (!result.ok) {
        setError(t(locale, errorKey[result.error]));
        return;
      }
      setDevCode(result.devCode);
      setStep("code");
    } catch {
      setError(t(locale, "failed"));
    } finally {
      setBusy(false);
    }
  }

  async function confirmCode() {
    setBusy(true);
    setError("");
    try {
      const result = await verifyOtp({ phone, code, firstName, lastName });
      if (!result.ok) {
        setError(t(locale, errorKey[result.error]));
        return;
      }
      const saved = result.address;
      setCpf(saved.cpf);
      setCep(saved.cep);
      setStreet(saved.street);
      setNumber(saved.number);
      setComplement(saved.complement);
      setDistrict(saved.district);
      setCity(saved.city);
      setState(saved.state || "SP");
      setStep(result.hasAddress ? "pay" : "address");
    } catch {
      setError(t(locale, "failed"));
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!addressReady()) {
      setStep("address");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await placeOrder({
        items: lines.map((line) => ({ id: line.id, qty: line.qty })),
        method,
        cpf,
        cep,
        street,
        number,
        complement,
        district,
        city,
        state,
        marketing,
      });
      if (!result.ok) {
        setError(t(locale, errorKey[result.error]));
        if (result.error === "unauthorized") setStep(user ? "address" : "who");
        if (result.error === "invalid_cpf" || result.error === "need_address") setStep("address");
        return;
      }
      cart.clear();
      setOrderId(result.id);
      setBalance(result.balance);
      setStep("done");
      router.refresh();
    } catch {
      setError(t(locale, "failed"));
    } finally {
      setBusy(false);
    }
  }

  const errorNote = error ? (
    <p ref={errorRef} className="rounded-2xl bg-white px-4 py-3 text-sm text-pitanga">
      {error}
    </p>
  ) : null;

  if (!ready && step !== "done") {
    return (
      <div className="px-4">
        <h1 className="text-3xl text-mata">{t(locale, "checkout")}</h1>
      </div>
    );
  }

  if (step !== "done" && lines.length === 0) {
    return (
      <div className="px-4">
        <h1 className="text-3xl text-mata">{t(locale, "checkout")}</h1>
        <p className="mt-3">{cart.items.length > 0 ? t(locale, "outOfStock") : t(locale, "emptyCart")}</p>
      </div>
    );
  }

  const devParts = devCode ? t(locale, "devCode", { code: "\u0001" }).split("\u0001") : [];

  return (
    <div className="px-4">
      <h1 className="text-3xl text-mata">{t(locale, "checkout")}</h1>
      {step !== "done" ? (
        <ul className="mt-4 divide-y divide-ink/10 text-sm">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center justify-between gap-3 py-2">
              <span>
                {line.name} <bdi dir="ltr">× {line.qty}</bdi>
              </span>
              <Money cents={line.priceCents * line.qty} />
            </li>
          ))}
        </ul>
      ) : null}

      {step === "who" ? (
        <div className="mt-4 space-y-3">
          <h2 className="text-xl">{t(locale, "stepWho")}</h2>
          <p className="text-sm text-ink/75">{t(locale, "registerLead")}</p>
          <label className="block text-sm">
            {t(locale, "firstName")}
            <input className={field} value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="given-name" />
          </label>
          <label className="block text-sm">
            {t(locale, "lastName")}
            <input className={field} value={lastName} onChange={(event) => setLastName(event.target.value)} autoComplete="family-name" />
          </label>
          <label className="block text-sm">
            {t(locale, "phone")}
            <input dir="ltr" className={field} inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="11999999999" />
          </label>
          {errorNote}
          <button type="button" disabled={busy} onClick={sendCode} className="w-full rounded-full bg-pitanga px-4 py-3 font-semibold text-ivory disabled:opacity-50">
            {t(locale, "sendCode")}
          </button>
        </div>
      ) : null}

      {step === "code" ? (
        <div className="mt-4 space-y-3">
          {devCode ? (
            <p className="rounded-2xl bg-ivory px-4 py-3 text-sm ring-1 ring-gold/50">
              {devParts[0]}
              <bdi dir="ltr" className="font-semibold tracking-widest">
                {devCode}
              </bdi>
              {devParts[1]}
            </p>
          ) : null}
          <label className="block text-sm">
            {t(locale, "code")}
            <input dir="ltr" className={field} inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} />
          </label>
          {errorNote}
          <button type="button" disabled={busy} onClick={confirmCode} className="w-full rounded-full bg-pitanga px-4 py-3 font-semibold text-ivory disabled:opacity-50">
            {t(locale, "verify")}
          </button>
        </div>
      ) : null}

      {step === "address" ? (
        <div className="mt-4 space-y-3">
          <h2 className="text-xl">{t(locale, "address")}</h2>
          <label className="block text-sm">
            {t(locale, "cpf")}
            <input dir="ltr" className={field} value={cpf} onChange={(event) => setCpf(event.target.value)} placeholder="390.533.447-05" />
          </label>
          <label className="block text-sm">
            {t(locale, "cep")}
            <input dir="ltr" className={field} inputMode="numeric" value={cep} onChange={(event) => lookupCep(event.target.value)} placeholder="01310-100" />
          </label>
          <label className="block text-sm">
            {t(locale, "street")}
            <input dir="ltr" className={field} value={street} onChange={(event) => setStreet(event.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              {t(locale, "number")}
              <input dir="ltr" className={field} value={number} onChange={(event) => setNumber(event.target.value)} />
            </label>
            <label className="block text-sm">
              {t(locale, "complement")}
              <input dir="ltr" className={field} value={complement} onChange={(event) => setComplement(event.target.value)} />
            </label>
          </div>
          <label className="block text-sm">
            {t(locale, "district")}
            <input dir="ltr" className={field} value={district} onChange={(event) => setDistrict(event.target.value)} />
          </label>
          <div className="grid grid-cols-[1fr_5rem] gap-3">
            <label className="block text-sm">
              {t(locale, "city")}
              <input dir="ltr" className={field} value={city} onChange={(event) => setCity(event.target.value)} />
            </label>
            <label className="block text-sm">
              {t(locale, "state")}
              <input dir="ltr" className={field} value={state} onChange={(event) => setState(event.target.value)} maxLength={2} />
            </label>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1" checked={marketing} onChange={(event) => setMarketing(event.target.checked)} />
            <span>{t(locale, "marketingOpt")}</span>
          </label>
          {errorNote}
          <button
            type="button"
            onClick={() => {
              if (addressReady()) setStep("pay");
            }}
            className="w-full rounded-full bg-pitanga px-4 py-3 font-semibold text-ivory"
          >
            {t(locale, "pay")}
          </button>
        </div>
      ) : null}

      {step === "pay" ? (
        <div className="mt-4 space-y-3">
          <h2 className="text-xl">{t(locale, "pay")}</h2>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setMethod("pix")} className={`rounded-2xl px-3 py-3 text-sm ${method === "pix" ? "bg-mata text-ivory" : "bg-white ring-1 ring-ink/10"}`}>
              {t(locale, "pixPay")}
            </button>
            <button type="button" onClick={() => setMethod("card")} className={`rounded-2xl px-3 py-3 text-sm ${method === "card" ? "bg-mata text-ivory" : "bg-white ring-1 ring-ink/10"}`}>
              {t(locale, "cardPay")}
            </button>
          </div>
          <dl className="space-y-1 text-sm">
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
          <p className="text-xs text-ink/60">{t(locale, "privacyBody")}</p>
          {errorNote}
          <button type="button" disabled={busy} onClick={pay} className="w-full rounded-full bg-pitanga px-4 py-3 font-semibold text-ivory disabled:opacity-50">
            {t(locale, "confirmPay")}
          </button>
          <button type="button" onClick={() => setStep("address")} className="text-sm text-mata">
            {t(locale, "back")}
          </button>
        </div>
      ) : null}

      {step === "done" ? (
        <div className="mt-4 space-y-3">
          <p>
            {t(locale, "orderOk", { id: "\u0001" }).split("\u0001")[0]}
            <bdi dir="ltr">{orderId}</bdi>
            {t(locale, "orderOk", { id: "\u0001" }).split("\u0001")[1]}
          </p>
          <p>
            <Line locale={locale} k="progress" cents={balance % GIFT_CENTS} />
          </p>
          <Link href={`/${locale}/conta`} className="inline-block font-semibold text-mata">
            {t(locale, "room")}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function openingStep(user: CheckoutUser | null) {
  if (!user) return "who";
  return addressComplete(user) ? "pay" : "address";
}
