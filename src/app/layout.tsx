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
  title: "Brock Exchange — Trade Crypto Smarter",
  description:
    "Brock Exchange is a next-generation cryptocurrency trading platform. Trade BTC, ETH, SOL, AVAX and 80+ assets with institutional-grade charts, instant settlement, and 24/7 live support.",
  keywords: [
    "Brock Exchange",
    "crypto exchange",
    "Bitcoin",
    "Ethereum",
    "trading terminal",
    "binary options",
    "crypto wallet",
    "BTC",
    "ETH",
  ],
  authors: [{ name: "Brock Exchange" }],
  openGraph: {
    title: "Brock Exchange — Trade Crypto Smarter",
    description: "Institutional-grade crypto trading for everyone.",
    siteName: "Brock Exchange",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brock Exchange",
    description: "Trade crypto smarter with Brock Exchange.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
