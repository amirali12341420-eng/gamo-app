import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "گامو | کلاب حرکت و پاداش",
  description:
    "اپلیکیشن لوکس حرکت و پاداش واقعی گامو (GAMO) — پیاده‌روی، چالش‌های تعهد، بازارچه کفش و استخر نقدی هفتگی.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F6F6F3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-theme="light"
      className={vazirmatn.variable}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased selection:bg-[var(--accent-kinetic)] selection:text-[var(--accent-on-kinetic)]">
        {children}
      </body>
    </html>
  );
}
