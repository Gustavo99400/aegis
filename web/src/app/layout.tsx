import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { MockVaultProvider } from "@/context/MockVaultContext";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "AEGIS · Pagos Protegidos por Entregas",
  description:
    "La forma más segura y simple de pagar y cobrar proyectos paso a paso. Resguarda el dinero en una bóveda y recibe tus pagos en 5 segundos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-vault-bg font-sans text-vault-text antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <MockVaultProvider>
              <AppShell>{children}</AppShell>
            </MockVaultProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
