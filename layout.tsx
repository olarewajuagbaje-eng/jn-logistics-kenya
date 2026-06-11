import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "JN Logistics Kenya | Professional Freight & Delivery Services",
  description:
    "Kenya's most reliable logistics partner. Real-time tracking, fast dispatch, and seamless delivery across Kenya and East Africa.",
  keywords: "logistics Kenya, freight transport Nairobi, last mile delivery, cross border transport",
  openGraph: {
    title: "JN Logistics Kenya",
    description: "Moving Kenya Forward — Professional logistics services with real-time tracking.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-body bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}
