import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { MockVaultProvider } from "@/context/MockVaultContext";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Aegis · Pagos por entregas en USDC",
  manifest: "/site.webmanifest",
  description:
    "El cliente deposita el proyecto completo en USDC antes de empezar y cada entrega se paga al aprobarla. Comisión de 0,5% sobre Stellar.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B1412" },
    { media: "(prefers-color-scheme: light)", color: "#F6F6F3" },
  ],
};

// Self-hosted by next/font: no request to Google at runtime and no layout shift on swap.
// Archivo is variable on weight and width; the width axis gives the condensed display voice.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

// Applies a saved dark preference before first paint, so dark-mode users never see a light flash.
const themeBootScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${archivo.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-screen bg-vault-bg font-sans text-vault-text antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <MockVaultProvider>
                <AppShell>{children}</AppShell>
              </MockVaultProvider>
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
