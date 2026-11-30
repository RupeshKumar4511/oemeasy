import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-inter" });

export const metadata: Metadata = { title: "oemeasy.com | Industrial Electrical, Automation & Test Equipment Marketplace" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-white text-gray-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">{children}</body>
    </html>
  );
}
