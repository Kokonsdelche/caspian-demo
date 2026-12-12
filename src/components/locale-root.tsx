"use client";

import { useLayoutEffect } from "react";
import { htmlLang, type Locale } from "@/lib/locale";

export function LocaleRoot({ locale }: { locale: Locale }) {
  useLayoutEffect(() => {
    document.documentElement.lang = htmlLang(locale);
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
  }, [locale]);

  return null;
}
