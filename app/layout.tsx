import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "../components/CartContext";
import { PixelProvider } from "../components/PixelProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "N'Traiteur  - Chef Audelia",
  description: "Vivez une expérience de commande  avec N'Traiteur.",
  icons: {
    icon: "/image/logo.webp",
    apple: "/image/logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PixelProvider>
          <CartProvider>{children}</CartProvider>
        </PixelProvider>
      </body>
    </html>
  );
}
