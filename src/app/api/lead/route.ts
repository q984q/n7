import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { DATA_DIR, updateLeads, LeadAttachment, LeadRecord } from "@/lib/cms";

const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 МБ
const ALLOWED_EXT = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".xls",
  ".xlsx",
  ".csv",
  ".doc",
  ".docx",
  ".dwg",
  ".dxf",
  ".txt",
  ".zip",
]);

function safeExt(fileName: string): string {
  const ext = path.extname(fileName || "").toLowerCase();
  return ALLOWED_EXT.has(ext) ? ext : "";
}

// Basic signature checks catch common extension spoofing, not malware or full
// file validity. Uploaded documents must still be treated as untrusted.
function matchesFileSignature(ext: string, bytes: Buffer): boolean {
  const begins = (signature: number[]) => bytes.subarray(0, signature.length).equals(Buffer.from(signature));
  switch (ext) {
    case ".pdf": return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
    case ".jpg":
    case ".jpeg": return begins([0xff, 0xd8, 0xff]);
    case ".png": return begins([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case ".webp": return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
    case ".xls":
    case ".doc": return begins([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case ".xlsx":
    case ".docx":
    case ".zip": return begins([0x50, 0x4b, 0x03, 0x04]) || begins([0x50, 0x4b, 0x05, 0x06]) || begins([0x50, 0x4b, 0x07, 0x08]);
    case ".dwg": return /^AC10[0-9]{2}/.test(bytes.subarray(0, 6).toString("ascii"));
    case ".dxf": return bytes.subarray(0, 18).toString("ascii").startsWith("AutoCAD Binary DXF") || !bytes.includes(0);
    case ".txt":
    case ".csv": return !bytes.includes(0);
    default: return false;
  }
}

export async function POST(request: Request) {
  try {
    // Content-Length is an early rejection when available. The deployment proxy
    // must also enforce a body limit, including for chunked requests.
    const contentLength = Number(request.headers.get("content-length"));
    if (contentLength > MAX_FILE_BYTES + 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "Размер запроса слишком велик" }, { status: 413 });
    }
    const contentType = request.headers.get("content-type") || "";
    let name = "";
    let phone = "";
    let email = "";
    let company = "";
    let bin = "";
    let city = "Казахстан";
    let type = "Запрос КП";
    let source = "Сайт N7 CONSTRUCTION";
    let message = "";
    let contextSummary = "";
    let items: LeadRecord["items"] = [];
    let totalKzt = 0;
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      name = String(form.get("name") || "").trim();
      phone = String(form.get("phone") || "").trim();
      email = String(form.get("email") || "").trim();
      company = String(form.get("company") || "").trim();
      bin = String(form.get("bin") || "").trim();
      city = String(form.get("city") || "Казахстан").trim();
      type = String(form.get("type") || "Запрос КП").trim();
      source = String(form.get("source") || "Сайт N7 CONSTRUCTION").trim();
      message = String(form.get("message") || "").trim();
      contextSummary = String(form.get("contextSummary") || "").trim();
      totalKzt = Number(form.get("totalKzt")) || 0;
      const rawItems = form.get("items");
      if (typeof rawItems === "string" && rawItems) {
        try {
          const parsed = JSON.parse(rawItems);
          if (Array.isArray(parsed)) items = parsed;
        } catch {
          items = [];
        }
      }
      const f = form.get("file");
      if (f && typeof f === "object" && "arrayBuffer" in f && f.size > 0) {
        uploadedFile = f as File;
      }
    } else {
      const body = await request.json();
      name = String(body.name || "").trim();
      phone = String(body.phone || "").trim();
      email = String(body.email || "").trim();
      company = String(body.company || "").trim();
      bin = String(body.bin || "").trim();
      city = String(body.city || "Казахстан").trim();
      type = String(body.type || "Запрос КП");
      source = String(body.source || "Сайт N7 CONSTRUCTION");
      message = String(body.message || "").trim();
      contextSummary = String(body.contextSummary || "");
      items = Array.isArray(body.items) ? body.items : [];
      totalKzt = Number(body.totalKzt) || 0;
    }

    if (!name || name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Пожалуйста, укажите ваше имя" },
        { status: 400 }
      );
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Укажите корректный номер телефона или WhatsApp" },
        { status: 400 }
      );
    }

    const now = new Date();
    const ticketId = `N7-${now.getFullYear()}-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
    const iso = now.toISOString();

    let attachment: LeadAttachment | undefined;
    if (uploadedFile) {
      if (uploadedFile.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Размер файла не должен превышать 8 МБ" },
          { status: 400 }
        );
      }
      const ext = safeExt(uploadedFile.name);
      if (!ext) {
        return NextResponse.json(
          {
            ok: false,
            error: "Допустимые форматы: PDF, JPG, PNG, XLSX, DOCX, CSV, DWG, ZIP",
          },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await uploadedFile.arrayBuffer());
      if (!matchesFileSignature(ext, buf)) {
        return NextResponse.json({ ok: false, error: "Содержимое файла не соответствует его формату" }, { status: 400 });
      }
      await fs.mkdir(UPLOADS_DIR, { recursive: true, mode: 0o700 });
      const storedName = `${crypto.randomUUID()}${ext}`;
      await fs.writeFile(path.join(UPLOADS_DIR, storedName), buf, { flag: "wx", mode: 0o600 });
      attachment = {
        fileName: uploadedFile.name.slice(0, 140),
        storedName,
        size: uploadedFile.size,
        mimeType: uploadedFile.type || "application/octet-stream",
      };
    }

    const entry: LeadRecord = {
      ticketId,
      status: "new",
      managerNote: "",
      createdAt: iso,
      updatedAt: iso,
      name,
      phone,
      email,
      company,
      bin,
      city,
      type,
      source,
      message,
      contextSummary,
      ...(attachment ? { attachment } : {}),
      items,
      totalKzt,
    };

    try {
      await updateLeads((leads) => { leads.unshift(entry); });
    } catch (error) {
      if (attachment) await fs.unlink(path.join(UPLOADS_DIR, attachment.storedName)).catch(() => {});
      throw error;
    }

    return NextResponse.json({
      ok: true,
      ticketId,
      createdAt: iso,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ошибка обработки заявки. Попробуйте ещё раз." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    service: "N7 CONSTRUCTION CRM Lead API",
    status: "operational",
  });
}
