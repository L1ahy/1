import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ОцениБизнес — сколько стоит ваш бизнес",
  description: "Серьёзная оценка малого бизнеса для обычных людей: три метода расчёта, разбор по формулам, план повышения цены и чек-лист проверки объявления. Не требуется экономическое образование.",
  keywords: ["оценка бизнеса", "сколько стоит бизнес", "продажа бизнеса", "калькулятор бизнеса", "покупка бизнеса", "DCF", "мультипликатор"],
  authors: [{ name: "ОцениБизнес" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "ОцениБизнес — сколько стоит ваш бизнес",
    description: "Оценка малого бизнеса за 10 минут: диапазон цены, формулы, план действий",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
