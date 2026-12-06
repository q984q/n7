import { promises as fs } from "fs";
import crypto from "crypto";
import path from "path";
import { NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/request-security";
import {
  isAdminAuthenticated,
  readLeads,
  updateLeads,
  DATA_DIR,
  LeadStatus,
  LeadRecord,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const VALID_STATUSES: LeadStatus[] = [
  "new",
  "in_progress",
  "kp_sent",
  "won",
  "archived",
];

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const leads = await readLeads();
  return NextResponse.json({ ok: true, leads });
}

export async function PATCH(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Недопустимый источник запроса" }, { status: 403 });
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const ticketId = String(body.ticketId || "");
  const lead = await updateLeads((leads) => {
    const found = leads.find((l) => l.ticketId === ticketId);
    if (!found) return null;
    if (body.status && VALID_STATUSES.includes(body.status)) found.status = body.status;
    if (typeof body.managerNote === "string") found.managerNote = body.managerNote;
    if (typeof body.totalKzt === "number") found.totalKzt = body.totalKzt;
    found.updatedAt = new Date().toISOString();
    return found;
  });
  if (!lead) return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
  return NextResponse.json({ ok: true, lead });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Недопустимый источник запроса" }, { status: 403 });
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const now = new Date();
  const iso = now.toISOString();
  const ticketId = `N7-${now.getFullYear()}-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

  const entry: LeadRecord = {
    ticketId,
    status: "new",
    managerNote: String(body.managerNote || ""),
    createdAt: iso,
    updatedAt: iso,
    name: String(body.name || "Клиент").trim(),
    phone: String(body.phone || "").trim(),
    email: String(body.email || "").trim(),
    company: String(body.company || "").trim(),
    bin: String(body.bin || "").trim(),
    city: String(body.city || "").trim(),
    type: String(body.type || "Запрос КП"),
    source: "Админ-панель",
    message: String(body.message || "").trim(),
    contextSummary: "",
    items: [],
    totalKzt: Number(body.totalKzt) || 0,
  };

  await updateLeads((leads) => { leads.unshift(entry); });
  return NextResponse.json({ ok: true, lead: entry });
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Недопустимый источник запроса" }, { status: 403 });
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const ticketId = searchParams.get("ticketId");
  if (!ticketId) {
    return NextResponse.json({ error: "Missing ticketId" }, { status: 400 });
  }
  const target = await updateLeads((leads) => {
    const index = leads.findIndex((l) => l.ticketId === ticketId);
    return index === -1 ? undefined : leads.splice(index, 1)[0];
  });
  if (target?.attachment?.storedName) {
    const safeName = path.basename(target.attachment.storedName);
    await fs.unlink(path.join(UPLOADS_DIR, safeName)).catch(() => {});
  }
  return NextResponse.json({ ok: true });
}
