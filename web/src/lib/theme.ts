// Shared by the server layout (boot script) and the client ThemeProvider.
// La clave no cambia con la marca de la pinza: quien eligió oscuro lo conserva.
export const THEME_STORAGE_KEY = "aegis_theme_v2";

export type ThemeMode = "dark" | "light";

/** Fondo de cada tema (--papel en globals.css), para la barra del navegador. */
export const THEME_COLOR: Record<ThemeMode, string> = { light: "#FBF7FB", dark: "#1E0915" };
