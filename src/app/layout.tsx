import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ОцениБизнес — система оценки стоимости малого бизнеса",
  description: "Не просто калькулятор, а система оценки: 4 метода расчёта (мультипликаторный, DCF, чистые активы, окупаемость), индекс привлекательности A–D, торговый план, чувствительность к прибыли, персональные советы и отчёт в PDF. Для обычных людей, без экономического образования.",
  keywords: ["оценка бизнеса", "сколько стоит бизнес", "продажа бизнеса", "калькулятор бизнеса", "покупка бизнеса", "DCF", "мультипликатор", "проверка объявления", "торг"],
  authors: [{ name: "ОцениБизнес" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "ОцениБизнес — сколько стоит ваш бизнес",
    description: "Оценка малого бизнеса за 10 минут: диапазон цены, индекс A–D, формулы, план действий и торговый план",
    siteName: "ОцениБизнес",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${inter.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
