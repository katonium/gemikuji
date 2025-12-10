import type { Metadata } from "next";
import { Noto_Sans_JP, Cherry_Bomb_One } from "next/font/google";
import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-sans",
});

const cherryBombOne = Cherry_Bomb_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-cherry-bomb",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_URL ? (process.env.VERCEL_URL.startsWith('http') ? process.env.VERCEL_URL : `https://${process.env.VERCEL_URL}`) : "http://localhost:3000"),
  title: "じぇみくじ",
  description: "ポジティブな兄とネガティブな弟の双子があなたの運勢を占います",
  openGraph: {
    title: "じぇみくじ",
    description: "#じぇみくじ でポジティブな兄とネガティブな弟の双子に運勢を占ってもらおう！",
    type: "website",
    locale: "ja_JP",
    siteName: "じぇみくじ",
    images: "/api/og",
  },
  twitter: {
    card: "summary_large_image",
    title: "じぇみくじ",
    description: "#じぇみくじ でポジティブな兄とネガティブな弟の双子に運勢を占ってもらおう！",
    images: "/api/og",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${notoSansJp.variable} ${cherryBombOne.variable} antialiased`}>{children}</body>
    </html>
  );
}
