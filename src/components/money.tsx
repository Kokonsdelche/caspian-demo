import { brl } from "@/lib/format";
import type { Locale } from "@/lib/locale";
import { t, type MsgKey } from "@/lib/messages";

export function Money({ cents, className }: { cents: number; className?: string }) {
  return (
    <bdi dir="ltr" className={className}>
      {brl(cents)}
    </bdi>
  );
}

export function Line({
  locale,
  k,
  cents,
  vars,
}: {
  locale: Locale;
  k: MsgKey;
  cents?: number;
  vars?: Record<string, string>;
}) {
  const text = t(locale, k, {
    ...vars,
    ...(cents !== undefined ? { price: "\u0001", value: "\u0001", have: "\u0001" } : {}),
  });
  if (cents === undefined || !text.includes("\u0001")) return <>{text}</>;
  const [before, after] = text.split("\u0001");
  return (
    <>
      {before}
      <Money cents={cents} />
      {after}
    </>
  );
}
