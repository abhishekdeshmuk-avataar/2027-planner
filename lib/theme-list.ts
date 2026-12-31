/** The colours live in app/themes.css. `bar` tints the phone's own status bar. */
export const THEMES = [
  { id: "lavender", name: "Lavender & Peach", note: "Your first look", bar: "#d3c5f3" },
  { id: "mocha", name: "Mocha Cream", note: "Sunday coffee", bar: "#f7eee2" },
  { id: "sage", name: "Sage Morning", note: "Windows open", bar: "#eef3ea" },
  { id: "blush", name: "Blush", note: "Golden hour", bar: "#fdeeee" },
  { id: "plum", name: "Plum Night", note: "City lights, rain", bar: "#2b1739" },
  { id: "midnight", name: "Midnight", note: "Everyone’s asleep", bar: "#12141b" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_COOKIE = "planner_theme";
export const themeOf = (id: unknown) => THEMES.find((t) => t.id === id) ?? THEMES[0];
