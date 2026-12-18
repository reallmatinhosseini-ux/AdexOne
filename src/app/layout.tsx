import type { Metadata } from "next";
import { DM_Sans, DM_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { NavProgress } from "@/components/nav-progress";
import { DemoBanner } from "@/components/demo-banner";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});
const mono = DM_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Adex ONE — Trading Journal & Intelligence",
  description:
    "The next-generation trading journal and intelligence platform. Track, analyze, and verify your trading performance.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sans.variable} ${mono.variable} antialiased`}>
        <ThemeProvider>
          <Suspense fallback={null}><NavProgress /></Suspense>
          <DemoBanner />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
