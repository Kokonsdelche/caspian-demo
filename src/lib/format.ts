export function brl(cents: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function digits(value: string) {
  const western = value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  return western.replace(/\D/g, "");
}

export function validCpf(value: string) {
  const cpf = digits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export function addressComplete(input: {
  cpf: string;
  cep: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
}) {
  return (
    validCpf(input.cpf) &&
    digits(input.cep).length === 8 &&
    input.street.trim().length > 0 &&
    input.number.trim().length > 0 &&
    input.district.trim().length > 0 &&
    input.city.trim().length > 0 &&
    input.state.trim().length >= 2
  );
}

export const GIFT_CENTS = 20000;
export const FREE_SHIP_CENTS = 14900;
export const SHIP_CENTS = 1690;
export const PIX_RATE = 0.05;

export function quote(merchandiseCents: number, method: "pix" | "card") {
  const discountCents = method === "pix" ? Math.round(merchandiseCents * PIX_RATE) : 0;
  const netCents = merchandiseCents - discountCents;
  const shippingCents = netCents === 0 || netCents >= FREE_SHIP_CENTS ? 0 : SHIP_CENTS;
  return {
    discountCents,
    netCents,
    shippingCents,
    totalCents: netCents + shippingCents,
  };
}
