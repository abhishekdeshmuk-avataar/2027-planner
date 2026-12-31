import type { MetadataRoute } from "next";
/** Lets a phone keep the planner on its Home Screen like an app. iPhones only allow notifications from there. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My 2027 planner", short_name: "2027", description: "Habits, goals, books, money and a calendar in one calm place.",
    id: "/", start_url: "/today", scope: "/", display: "standalone", background_color: "#efe6fb", theme_color: "#efe6fb",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
