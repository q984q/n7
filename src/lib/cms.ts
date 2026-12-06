import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";
import { Product } from "@/data/products";
import { SITE_CONFIG } from "@/config/site";

export const ADMIN_COOKIE = "n7_admin_session";

export const DATA_DIR = process.env.N7_DATA_DIR || path.join(process.cwd(), "data");
const CMS_FILE = path.join(DATA_DIR, "cms.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

export interface ProductOverride {
  name?: string;
  price?: number;
  installPrice?: number;
  inStock?: boolean;
  stockNote?: string;
  badge?: string;
  featured?: boolean;
  hidden?: boolean;
}

export interface CmsSettings {
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  workingHours: string;
  bin: string;
  iik: string;
  bank: string;
  promoBannerActive: boolean;
  promoBannerText: string;
}

export interface CmsDatabase {
  adminLogin: string;
  adminPassHash: string;
  sessionSecret: string;
  settings: CmsSettings;
  productOverrides: Record<string, ProductOverride>;
  customProducts: Product[];
}

export type LeadStatus = "new" | "in_progress" | "kp_sent" | "won" | "archived";

export interface LeadAttachment {
  fileName: string;
  storedName: string;
  size: number;
  mimeType: string;
}

export interface LeadRecord {
  ticketId: string;
  status: LeadStatus;
  managerNote: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  bin: string;
  city: string;
  type: string;
  source: string;
  message: string;
  contextSummary: string;
  attachment?: LeadAttachment;
  items: {
    sku: string;
    name: string;
    qty: number;
    unit: string;
    unitPrice: number;
    optionsNote?: string;
    includeInstall?: boolean;
  }[];
  totalKzt: number;
}

const LEGACY_SESSION_SECRET = crypto.createHash("sha256").update("n7-construction-admin-session-v2").digest("hex");
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function legacyHashPassword(password: string): string {
  return crypto.createHash("sha256").update(`n7_salt::${password}`).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  return `scrypt$${salt}$${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (password.length > 1024) return false;
  let actual: Buffer;
  let expected: Buffer;
  if (stored.startsWith("scrypt$")) {
    const parts = stored.split("$");
    if (parts.length !== 3 || !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{128}$/.test(parts[2])) return false;
    actual = crypto.scryptSync(password, parts[1], 64);
    expected = Buffer.from(parts[2], "hex");
  } else {
    if (!/^[a-f0-9]{64}$/.test(stored)) return false;
    actual = Buffer.from(legacyHashPassword(password), "hex");
    expected = Buffer.from(stored, "hex");
  }
  return crypto.timingSafeEqual(actual, expected);
}

export function needsCredentialUpgrade(db: CmsDatabase): boolean {
  return !db.adminPassHash.startsWith("scrypt$") || !db.sessionSecret || db.sessionSecret === LEGACY_SESSION_SECRET;
}

export function createSessionToken(login: string, secret: string): string {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${Buffer.from(login, "utf-8").toString("base64url")}.${expires}`;
  const hmac = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

function getDefaultCms(): CmsDatabase {
  return {
    adminLogin: "admin",
    adminPassHash: legacyHashPassword("n7admin2026"),
    sessionSecret: LEGACY_SESSION_SECRET,
    settings: {
      phone: SITE_CONFIG.phone,
      whatsappNumber: SITE_CONFIG.whatsappNumber,
      email: SITE_CONFIG.email,
      address: SITE_CONFIG.address,
      workingHours: SITE_CONFIG.workingHours,
      bin: SITE_CONFIG.bin,
      iik: SITE_CONFIG.iik,
      bank: SITE_CONFIG.bank,
      promoBannerActive: false,
      promoBannerText: "",
    },
    productOverrides: {},
    customProducts: [],
  };
}

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function readCms(): Promise<CmsDatabase> {
  const defaults = getDefaultCms();
  try {
    await ensureDir();
    const raw = await fs.readFile(CMS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
    return {
      adminLogin: parsed.adminLogin || defaults.adminLogin,
      adminPassHash: parsed.adminPassHash || defaults.adminPassHash,
      sessionSecret: parsed.sessionSecret || defaults.sessionSecret,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      productOverrides: parsed.productOverrides || {},
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return defaults;
    throw error;
  }
}

// Serialize read-modify-write operations, including credential migration, across
// processes sharing the data directory. A stale lock requires operator review.
export async function withCmsLock<T>(operation: () => Promise<T>): Promise<T> {
  await ensureDir();
  const lockPath = path.join(DATA_DIR, "cms.lock");
  let lock: Awaited<ReturnType<typeof fs.open>> | undefined;
  for (let attempt = 0; attempt < 200; attempt++) {
    try {
      lock = await fs.open(lockPath, "wx", 0o600);
      break;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }
  if (!lock) throw new Error("CMS storage is busy or locked");
  try {
    return await operation();
  } finally {
    await lock.close();
    await fs.unlink(lockPath);
  }
}

export async function writeCms(db: CmsDatabase): Promise<void> {
  await ensureDir();
  const temp = path.join(DATA_DIR, `.cms-${crypto.randomUUID()}.tmp`);
  try {
    await fs.writeFile(temp, JSON.stringify(db, null, 2), { mode: 0o600, flag: "wx" });
    await fs.rename(temp, CMS_FILE);
  } finally {
    await fs.unlink(temp).catch(() => {});
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const store = await cookies();
    const token = store.get(ADMIN_COOKIE)?.value;
    if (!token) return false;
    const parts = token.split(".");
    if (parts.length !== 3 || !/^\d{10}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
    const expires = Number(parts[1]);
    if (expires <= Math.floor(Date.now() / 1000) || expires > Math.floor(Date.now() / 1000) + SESSION_SECONDS) return false;
    const db = await readCms();
    if (needsCredentialUpgrade(db)) return false;
    if (parts[0] !== Buffer.from(db.adminLogin, "utf-8").toString("base64url")) return false;
    const expected = crypto.createHmac("sha256", db.sessionSecret).update(`${parts[0]}.${parts[1]}`).digest();
    return crypto.timingSafeEqual(Buffer.from(parts[2], "hex"), expected);
  } catch {
    return false;
  }
}

export function applyProductOverrides(
  baseProducts: Product[],
  overrides: Record<string, ProductOverride>,
  customProducts: Product[] = [],
  includeHidden = false
): Product[] {
  const combined = [...customProducts, ...baseProducts];
  const result: Product[] = [];

  for (const prod of combined) {
    const ov = overrides[prod.id];
    if (!includeHidden && ov?.hidden) continue;

    const isCustom = customProducts.some((custom) => custom.id === prod.id);
    if (!ov && !isCustom) {
      result.push(prod);
      continue;
    }
    const override = ov || {};

    const price = typeof override.price === "number" && override.price >= 0 ? override.price : prod.price;
    const installPrice =
      typeof override.installPrice === "number" && override.installPrice >= 0
        ? override.installPrice
        : prod.installPrice;

    // The admin sets one price, not a discount schedule. Do not invent tiers.
    const tiers = isCustom || typeof override.price === "number"
      ? [{ minQty: prod.minOrder, label: "Базовый объём", price, discount: price > 0 ? "Базовая цена" : "По запросу" }]
      : prod.tiers;

    result.push({
      ...prod,
      name: override.name?.trim() ? override.name.trim() : prod.name,
      price,
      installPrice,
      tiers,
      inStock: typeof override.inStock === "boolean" ? override.inStock : prod.inStock,
      stockNote: override.stockNote !== undefined ? override.stockNote : prod.stockNote,
      badge: override.badge !== undefined ? override.badge || undefined : prod.badge,
      featured: typeof override.featured === "boolean" ? override.featured : prod.featured,
    });
  }

  return result;
}

// A missing file represents an empty database. Corrupt or unreadable data must
// never be silently treated as empty: that could overwrite existing leads.
export async function readLeads(): Promise<LeadRecord[]> {
  try {
    const raw = await fs.readFile(LEADS_FILE, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Invalid leads database");
    return parsed as LeadRecord[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

// Serializes mutations across processes sharing this directory. The lock file
// is deliberately not removed on timeout: an operator must investigate a stale
// lock after a crash rather than risking concurrent writes and lost data.
export async function updateLeads<T>(mutate: (leads: LeadRecord[]) => T): Promise<T> {
  await ensureDir();
  const lockPath = path.join(DATA_DIR, "leads.lock");
  let lock: Awaited<ReturnType<typeof fs.open>> | undefined;
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      lock = await fs.open(lockPath, "wx", 0o600);
      break;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }
  if (!lock) throw new Error("Lead storage is busy or locked");
  let tempPath: string | undefined;
  try {
    const leads = await readLeads();
    const result = mutate(leads);
    tempPath = path.join(DATA_DIR, `.leads-${crypto.randomUUID()}.tmp`);
    await fs.writeFile(tempPath, JSON.stringify(leads, null, 2), { mode: 0o600, flag: "wx" });
    await fs.rename(tempPath, LEADS_FILE);
    tempPath = undefined;
    return result;
  } finally {
    if (tempPath) await fs.unlink(tempPath).catch(() => {});
    await lock.close();
    await fs.unlink(lockPath);
  }
}
