import "./globals.css";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Perfumaria Roccas",
  description: "A melhor inspiração para o seu perfume.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // lang="pt-BR": evita que o Chrome ofereça/aplique tradução automática, que
    // reescreve o DOM (class no <html>, <font> no conteúdo) antes do React hidratar.
    // suppressHydrationWarning: extensões do navegador (Grammarly, Dark Reader,
    // tradutores, antivírus) injetam atributos no <body> antes da hidratação;
    // o React apenas ignora divergências de atributos desse elemento — um nível
    // de profundidade, os filhos continuam sendo validados.
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        {children}
        <Toaster position="bottom-center" richColors theme="light" />
      </body>
    </html>
  );
}
