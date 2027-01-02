import type { Metadata, Viewport } from "next";
import { Doto, Fraunces, Manrope, Kalam } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { THEME_COOKIE, themeOf } from "@/lib/theme-list";
import "./globals.css";
import "./themes.css";
import "./motion.css";

const hand = Kalam({ subsets: ["latin"], weight: "400", variable: "--hand", preload: false });
const serif = Fraunces({ subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"], variable: "--serif" });
const sans = Manrope({ subsets: ["latin", "latin-ext"], variable: "--sans" });
const dots = Doto({ subsets: ["latin"], weight: ["900"], variable: "--dots" });

export const metadata: Metadata = { title: "My 2027 planner", description: "Habits, goals, books, money and a calendar in one calm place.", appleWebApp: { capable: true, title: "2027", statusBarStyle: "default" } };
const theme = async () => themeOf((await cookies()).get(THEME_COOKIE)?.value);
export const generateViewport = async (): Promise<Viewport> => ({ width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: (await theme()).bar });

export default async function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" data-theme={(await theme()).id} suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${dots.variable} ${hand.variable}`}><body>{children}</body></html>;
}
