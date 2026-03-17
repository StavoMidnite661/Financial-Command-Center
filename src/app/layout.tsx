import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ToolbarProvider } from "@/components/ToolbarProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SOVR Financial Command Center | Enterprise Dashboard",
  description: "Enterprise-grade financial command center with blockchain integration, real-time transaction monitoring, SPV verification, and AI-powered insights.",
  keywords: ["SOVR", "Financial Dashboard", "Blockchain", "Web3", "SPV", "Command Center", "Enterprise"],
  authors: [{ name: "SOVR Development Holdings LLC" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "SOVR Financial Command Center",
    description: "Enterprise-grade financial command center with blockchain integration",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ToolbarProvider />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
