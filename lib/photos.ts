import { hideToast, toast } from "./ui";

/** Shrinks a photo to at most 1600 px so it uploads fast. */
async function shrink(f: File) {
  const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.round(b.width * k);
  c.height = Math.round(b.height * k);
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(b, 0, 0, c.width, c.height);
  return { blob: await new Promise<Blob>((ok, no) => c.toBlob((v) => (v ? ok(v) : no(new Error("No image"))), "image/jpeg", 0.86)), ratio: b.width / b.height };
}
const pause = () => new Promise((r) => setTimeout(r, 1800));

/** Uploads one by one and hands back each photo that made it. */
export async function upload(files: File[], added: (p: { asset: string; ratio: number }) => void) {
  for (const [i, f] of files.entries()) {
    toast(`Adding photo ${i + 1} of ${files.length}`);
    const s = await shrink(f).catch(() => null);
    if (!s) { toast(`${f.name} is not a photo this browser can read`); await pause(); continue; }
    const r = await fetch("/api/photos", { method: "POST", body: s.blob }).catch(() => null);
    if (!r?.ok) { toast((await r?.json().catch(() => null))?.error ?? "That photo did not upload. Check your connection"); await pause(); continue; }
    added({ asset: (await r.json()).id, ratio: s.ratio });
    hideToast();
  }
}
export const photoUrl = (asset: string) => `/api/photos/${encodeURIComponent(asset)}`;
export const erase = (asset: string) => void fetch(photoUrl(asset), { method: "DELETE" }).catch(() => {});
