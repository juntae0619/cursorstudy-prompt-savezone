import type { Metadata } from "next";

import { ThemeProviders } from "@/components/theme-providers";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: "바로바로 제미나이 · 프롬프트 검색",
  description:
    "스프레드시트의 장·절·쪽수·프롬프트를 검색하고 클립보드로 복사합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <ThemeProviders>
          {children}
          <Toaster position="top-center" richColors />
        </ThemeProviders>
      </body>
    </html>
  );
}
