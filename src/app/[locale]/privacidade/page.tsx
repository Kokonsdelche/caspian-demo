import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { t } from "@/lib/messages";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  return (
    <article className="px-4">
      <h1 className="text-3xl text-mata">{t(locale, "privacy")}</h1>
      <p className="mt-4 leading-relaxed">{t(locale, "privacyBody")}</p>
    </article>
  );
}
