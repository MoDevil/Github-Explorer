import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "github explorer",
  description: "Explore GitHub profiles and repositories.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <nav className="flex items-center justify-between border-b border-gray-800 bg-gray-950 px-6 py-4 text-sm sm:px-10">
          <Link className="font-semibold text-white" href="/">
            github explorer
          </Link>
          <Link className="text-gray-400 transition hover:text-white" href="/compare">
            compare
          </Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
