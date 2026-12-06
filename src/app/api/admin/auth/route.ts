import crypto from "crypto";
import { NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/request-security";
import {
  readCms,
  hashPassword,
  verifyPassword,
  needsCredentialUpgrade,
  writeCms,
  withCmsLock,
  createSessionToken,
  isAdminAuthenticated,
  ADMIN_COOKIE,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Недопустимый источник запроса" }, { status: 403 });
  try {
    const { login, password } = await request.json();
    return await withCmsLock(async () => {
    const db = await readCms();

    const inputLogin = String(login || "").trim().toLowerCase();
    const inputPassword = String(password || "");

    if (
      inputLogin !== db.adminLogin.toLowerCase() ||
      !verifyPassword(inputPassword, db.adminPassHash)
    ) {
      return NextResponse.json(
        { ok: false, error: "Неверный логин или пароль администратора" },
        { status: 401 }
      );
    }

    if (needsCredentialUpgrade(db)) {
      db.adminPassHash = hashPassword(inputPassword);
      db.sessionSecret = crypto.randomBytes(32).toString("hex");
      await writeCms(db);
    }
    const token = createSessionToken(db.adminLogin, db.sessionSecret);
    const res = NextResponse.json({ ok: true, login: db.adminLogin });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 3600,
    });
    return res;
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ошибка авторизации" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "Недопустимый источник запроса" }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
