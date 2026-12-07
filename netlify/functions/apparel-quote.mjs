import { createHmac, timingSafeEqual } from "node:crypto";
import { CATEGORY_IDS, PLACEMENTS, loadProduct } from "../lib/apparel/catalog.mjs";
import { HttpError, cleanText, fail, handleError, isEmail, json, newId, readJson, shortNumber } from "../lib/apparel/http.mjs";
import { artwork, getJSON, setJSON } from "../lib/apparel/store.mjs";

const ORG_TYPES = ["business", "church", "organization", "school-team", "family-event", "individual"];
const MAX_FILES = 6;
const MAX_FILE_BYTES = 4.5 * 1024 * 1024;
const ALLOWED = {
  "image/png": "png", "image/jpeg": "jpg", "application/pdf": "pdf", "image/svg+xml": "svg",
  "application/postscript": "eps", "application/illustrator": "ai",
};
const UPLOAD_WINDOW_MS = 60 * 60 * 1000;

function uploadSecret() {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new HttpError(503, "Uploads are not configured.");
  return s;
}
const sign = (quoteId, exp) => createHmac("sha256", uploadSecret()).update(`upload|${quoteId}|${exp}`).digest("hex");

function verifyToken(quoteId, token) {
  const [expStr, sig] = String(token || "").split(".");
  const exp = Number(expStr);
  if (!sig || !Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = Buffer.from(sign(quoteId, exp));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

function sniff(bytes, type) {
  const head = Buffer.from(bytes.slice(0, 8));
  if (type === "image/png") return head.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  if (type === "image/jpeg") return head[0] === 0xff && head[1] === 0xd8;
  if (type === "application/pdf" || type === "application/illustrator") return head.toString("latin1").startsWith("%PDF");
  if (type === "application/postscript") return head.toString("latin1").startsWith("%!PS") || head[0] === 0xc5;
  if (type === "image/svg+xml") return /<svg[\s>]/i.test(Buffer.from(bytes.slice(0, 4096)).toString("utf8"));
  return false;
}

async function createQuote(req) {
  const b = await readJson(req);
  if (b.website) return json(200, { ok: true });

  const name = cleanText(b.name, 120);
  const email = cleanText(b.email, 200).toLowerCase();
  if (!name) throw new HttpError(400, "Please enter your name.");
  if (!isEmail(email)) throw new HttpError(400, "Please enter a valid email address.");
  const orgType = ORG_TYPES.includes(b.orgType) ? b.orgType : "individual";

  const product = await loadProduct(String(b.garmentId || ""));
  if (!product || !product.active || !product.customizable) throw new HttpError(400, "Please select a garment.");
  if (!CATEGORY_IDS.includes(product.category)) throw new HttpError(400, "Please select a garment.");

  const colors = (Array.isArray(b.colors) ? b.colors : []).filter((c) => product.colors.some((pc) => pc.name === c));
  if (!colors.length) throw new HttpError(400, "Please choose at least one color.");

  const sizes = {};
  let totalQty = 0;
  for (const size of product.sizes) {
    const q = Number.parseInt(b.sizes?.[size], 10);
    if (Number.isInteger(q) && q > 0 && q <= 5000) {
      sizes[size] = q;
      totalQty += q;
    }
  }
  if (!totalQty) throw new HttpError(400, "Please enter a quantity for at least one size.");

  const allowedPlacements = product.placements?.length ? product.placements : ["front"];
  const placements = (Array.isArray(b.placements) ? b.placements : [])
    .filter((p) => PLACEMENTS.includes(p) && allowedPlacements.includes(p));
  if (!placements.length) throw new HttpError(400, "Please choose at least one print placement.");

  let deliveryDate = null;
  if (b.deliveryDate) {
    const d = new Date(`${b.deliveryDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime()) || d.getTime() < Date.now() - 86400000) throw new HttpError(400, "Please choose a future delivery date.");
    deliveryDate = b.deliveryDate;
  }

  const quote = {
    id: newId("qt_"),
    number: shortNumber("Q"),
    createdAt: new Date().toISOString(),
    status: "new",
    customer: {
      name, email, phone: cleanText(b.phone, 40),
      organization: cleanText(b.organization, 160), orgType,
    },
    garmentId: product.id, garmentName: product.name,
    colors, sizes, totalQty, placements,
    eventName: cleanText(b.eventName, 160),
    instructions: cleanText(b.instructions, 4000),
    deliveryDate,
    artwork: [],
    history: [{ at: new Date().toISOString(), event: "Quote requested" }],
  };
  await setJSON(`quotes/${quote.id}`, quote);

  const exp = Date.now() + UPLOAD_WINDOW_MS;
  return json(200, { ok: true, quoteId: quote.id, number: quote.number, uploadToken: `${exp}.${sign(quote.id, exp)}` });
}

async function uploadArtwork(req, quoteId) {
  const token = new URL(req.url).searchParams.get("token");
  if (!verifyToken(quoteId, token)) throw new HttpError(403, "Upload link expired. Please email your artwork to the studio.");
  const quote = await getJSON(`quotes/${quoteId}`);
  if (!quote) throw new HttpError(404, "Quote not found.");
  if (quote.artwork.length >= MAX_FILES) throw new HttpError(400, `Up to ${MAX_FILES} files per request.`);

  const type = (req.headers.get("content-type") || "").split(";")[0].trim();
  const ext = ALLOWED[type];
  if (!ext) throw new HttpError(415, "Accepted formats: PNG, JPG, PDF, SVG, AI, EPS.");
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (!bytes.length) throw new HttpError(400, "Empty file.");
  if (bytes.length > MAX_FILE_BYTES) throw new HttpError(413, "Files must be under 4.5 MB. Larger files can be sent after we follow up.");
  if (!sniff(bytes, type)) throw new HttpError(415, "That file doesn't match its format.");

  const originalName = cleanText(decodeURIComponent(req.headers.get("x-file-name") || "artwork"), 120).replace(/[^\w.\- ]+/g, "_");
  const key = `${quoteId}/${crypto.randomUUID()}.${ext}`;
  await artwork().set(key, bytes, { metadata: { contentType: type, name: originalName } });
  quote.artwork.push({ key, name: originalName, type, size: bytes.length, uploadedAt: new Date().toISOString() });
  await setJSON(`quotes/${quoteId}`, quote);
  return json(200, { ok: true, file: { name: originalName, size: bytes.length } });
}

export default async (req, context) => {
  if (req.method !== "POST") return fail(405, "Method not allowed");
  try {
    const quoteId = context.params?.id;
    if (quoteId) {
      if (!/^qt_[a-z0-9]+$/.test(quoteId)) return fail(404, "Quote not found.");
      return await uploadArtwork(req, quoteId);
    }
    return await createQuote(req);
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: ["/api/apparel/quote", "/api/apparel/quote/:id/artwork"] };
