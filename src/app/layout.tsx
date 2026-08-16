import type { Metadata, Viewport } from "next";
import "./globals.css";
import AOSBoshlash from "@/components/animatsiya";

export const metadata: Metadata = {
  title: {
    default: "Lazzat — restoran boshqaruvi",
    template: "%s · Lazzat",
  },
  description:
    "Buyurtma, stol, navbat, ombor va kunlik tushum — bitta oddiy tizimda.",
};

export const viewport: Viewport = {
  themeColor: "#1c1916",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz">
      <body className="min-h-dvh antialiased">
        <AOSBoshlash />
        {children}
      </body>
    </html>
  );
}
