import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import localFont from "next/font/local";
import { headers } from "next/headers";
import "./globals.css";
import { htmlLang, isLocale } from "@/lib/locale";

const sans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-sans-face",
});

const display = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display-face",
});

const vazir = localFont({
  src: [
    { path: "../fonts/Vazirmatn-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Vazirmatn-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Vazirmatn-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/Vazirmatn-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-vazir-face",
});

export const metadata: Metadata = {
  title: "Caspian",
  description: "Sabonetes, cremes e body splash. Modo experimental.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const localeHeader = (await headers()).get("x-locale") ?? "pt";
  const locale = isLocale(localeHeader) ? localeHeader : "pt";
  const dir = locale === "fa" ? "rtl" : "ltr";

  return (
    <html lang={htmlLang(locale)} dir={dir} className={`${sans.variable} ${display.variable} ${vazir.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
