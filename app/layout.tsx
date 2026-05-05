import type { Metadata } from "next";
import { Quicksand } from "next/font/google"; // Font yang bulat dan lucu
import "./globals.css";

const quicksand = Quicksand({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "JepretBox - Foto Lucu, Kenangan Gemes!",
  description: "Web Photobooth Lucu",
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={quicksand.className}>{children}</body>
    </html>
  );
}