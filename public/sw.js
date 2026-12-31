// Shows reminders while the planner is closed. It stores nothing and does not touch how pages load.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let n = {};
  try { n = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(n.title || "Reminder", { body: n.body || "", tag: n.tag, renotify: !!n.tag, icon: "/icon-192.png", badge: "/badge.png" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: "window", includeUncontrolled: true }))[0];
    if (!open) return self.clients.openWindow("/today#reminders");
    await open.focus();
    open.postMessage("reminders");
  })());
});
