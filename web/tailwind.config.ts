import type { Config } from "tailwindcss";

/** Theme colour backed by an RGB-channel CSS variable, so `/<alpha>` modifiers work. */
const channel = (name: string) => `rgb(var(--vault-${name}-rgb) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  // Hover styles only on devices that can really hover (no sticky hover after a tap).
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Una sola familia para todo, también cifras y huellas (con cifras tabulares).
        sans: ["var(--font-chivo)", "Arial", "sans-serif"],
        display: ["var(--font-chivo)", "Arial", "sans-serif"],
        mono: ["var(--font-chivo)", "Arial", "sans-serif"],
      },
      colors: {
        // Colores del manual que no tienen equivalente en la escala vault.
        lila: "var(--lila)",
        trazo: "var(--trazo)",
        grana: { DEFAULT: "var(--grana)", honda: "var(--grana-honda)" },
        vault: {
          bg: "var(--vault-bg)",
          surface: "var(--vault-surface)",
          elevated: "var(--vault-elevated)",
          border: "var(--vault-border)",
          "border-strong": "var(--vault-border-strong)",
          text: channel("text"),
          muted: channel("muted"),
          primary: channel("primary"),
          "primary-ink": channel("primary-ink"),
          "on-primary": channel("on-primary"),
          cyan: channel("cyan"),
          amber: channel("amber"),
          success: channel("success"),
          danger: channel("danger"),
          "on-accent": channel("on-accent"),
        },
      },
      // La marca solo tiene una esquina: 4px.
      borderRadius: {
        lg: "4px",
        xl: "4px",
        "2xl": "4px",
        "3xl": "4px",
      },
      transitionTimingFunction: {
        "out-strong": "var(--ease-out)",
        "in-out-strong": "var(--ease-in-out)",
        drawer: "var(--ease-drawer)",
      },
    },
  },
  plugins: [],
};

export default config;
