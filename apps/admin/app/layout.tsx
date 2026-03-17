import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora"
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope"
});

export const metadata: Metadata = {
  title: "Nerra Control Center",
  description: "Operations and treasury console for the Nerra fintech platform"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${sora.variable} ${manrope.variable} bg-cloud font-[var(--font-manrope)] text-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}

