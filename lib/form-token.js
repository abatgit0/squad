import { MIN_FILL_MS } from "./config";

const encoder = new TextEncoder();

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(value, key) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(value));
  return toBase64Url(new Uint8Array(signature));
}

function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// The proxy stamps a start time in a cookie when it serves the form. Sign it
// so a bot cannot invent an old timestamp. DROP_PASSWORD is the first choice;
// if it is blank, the server-only Supabase key keeps production signed without
// adding another environment variable. Local dev with neither stays unsigned.
function signingKey() {
  return process.env.DROP_PASSWORD || process.env.SUPABASE_SERVICE_KEY || "";
}

export async function createFormToken(now = Date.now()) {
  const issued = String(now);
  const key = signingKey();
  if (!key) return issued;
  return `${issued}.${await sign(`squad-form:${issued}`, key)}`;
}

export async function verifyFormToken(token, now = Date.now()) {
  if (!token) return { ok: false, reason: "missing" };

  const [issuedRaw, signature] = token.split(".");
  const issued = Number(issuedRaw);
  if (!issuedRaw || !Number.isFinite(issued) || issued <= 0) {
    return { ok: false, reason: "malformed" };
  }

  const key = signingKey();
  if (key) {
    if (!signature) return { ok: false, reason: "unsigned" };
    const expected = await sign(`squad-form:${issued}`, key);
    if (!equal(signature, expected)) return { ok: false, reason: "signature" };
  }

  const elapsed = now - issued;
  if (elapsed < MIN_FILL_MS) return { ok: false, reason: "fast", elapsed };
  return { ok: true, elapsed };
}
