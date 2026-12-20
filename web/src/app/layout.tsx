import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { THEME_COLOR, THEME_STORAGE_KEY } from "@/lib/theme";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { MockVaultProvider } from "@/context/MockVaultContext";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Aegis: el pago ya está puesto",
  manifest: "/site.webmanifest",
  description:
    "Tu cliente deposita antes de que empieces y cada hito aprobado te paga su parte.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
  ],
};

// Chivo, variable en peso, servida desde el proyecto. Licencia SIL Open Font 1.1.
const chivo = localFont({
  src: "./fonts/chivo.woff2",
  weight: "100 900",
  variable: "--font-chivo",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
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
      className={chivo.variable}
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
