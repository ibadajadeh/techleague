import type { Metadata } from "next";
import { Archivo, Space_Grotesk, Space_Mono } from "next/font/google";
import "./studio.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KRAKE® — Brutalist Creative & Digital Agency",
  description:
    "Independent creative agency crafting bold brand identities, kinetic web experiences, motion systems, and unapologetic campaigns across Jakarta, Berlin, and Tokyo.",
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${archivo.variable} ${spaceGrotesk.variable} ${spaceMono.variable} studio-root min-h-screen`}
    >
      <div className="studio-grain" aria-hidden="true" />
      {children}
    </div>
  );
}
