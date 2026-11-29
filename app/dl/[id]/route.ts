import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { dbConfigured } from "@/lib/db";
import { countDownload, getDoc } from "@/lib/downloads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

// Serves a published document under a readable file name, and counts the download.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || !dbConfigured()) return new Response("Not found", { status: 404 });
  const doc = await getDoc(id).catch(() => null);
  if (!doc || !doc.published) return new Response("Not found", { status: 404 });
  void countDownload(id);

  if (doc.file.startsWith("/docs/")) return new Response(null, { status: 302, headers: { Location: doc.file } });
  if (!/^[a-f0-9]{32}\.(pdf|docx|xlsx|pptx)$/.test(doc.file) || !process.env.UPLOAD_DIR) return new Response("Not found", { status: 404 });
  const full = path.join(process.env.UPLOAD_DIR, "docs", doc.file);
  try {
    const s = await stat(full);
    const base = doc.title.replace(/[\\/:*?"<>|\r\n]+/g, " ").trim().slice(0, 100) || "document";
    const ascii = base.replace(/[^\x20-\x7e]/g, "_");
    return new Response(Readable.toWeb(createReadStream(full)) as ReadableStream, {
      headers: {
        "Content-Type": TYPES[doc.ext] ?? "application/octet-stream",
        "Content-Length": String(s.size),
        "Content-Disposition": `attachment; filename="${ascii}.${doc.ext}"; filename*=UTF-8''${encodeURIComponent(base)}.${doc.ext}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
