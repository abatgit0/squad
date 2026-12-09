import { createClient } from "@supabase/supabase-js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DEV_FILE = path.join(process.cwd(), ".data", "waitlist.json");
let devQueue = Promise.resolve();

// Supabase shows a Project URL and a REST endpoint. Accept either, plus a
// trailing slash, so an easy copy-paste mistake does not break signups.
function projectUrl(raw) {
  if (!raw) return "";
  return raw.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
}

function supabase() {
  const url = projectUrl(process.env.SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function findExisting(client, whatsapp, email) {
  const byPhone = await client
    .from("waitlist_signups")
    .select("id")
    .eq("whatsapp", whatsapp)
    .maybeSingle();
  if (byPhone.error) throw byPhone.error;
  if (byPhone.data) return byPhone.data.id;

  const byEmail = await client
    .from("waitlist_signups")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (byEmail.error) throw byEmail.error;
  return byEmail.data?.id ?? null;
}

async function addToSupabase(client, { whatsapp, email, consent }) {
  const insert = await client
    .from("waitlist_signups")
    .insert({ whatsapp, email, consent })
    .select("id")
    .single();

  if (!insert.error) {
    return { memberNo: insert.data.id, duplicate: false };
  }

  const isDuplicate =
    insert.error.code === "23505" || /duplicate key/i.test(insert.error.message || "");

  if (!isDuplicate) throw insert.error;

  const existing = await findExisting(client, whatsapp, email);
  if (existing) return { memberNo: existing, duplicate: true };

  // A concurrent delete between insert and select: try once more.
  const retry = await client
    .from("waitlist_signups")
    .insert({ whatsapp, email, consent })
    .select("id")
    .single();
  if (retry.error) throw retry.error;
  return { memberNo: retry.data.id, duplicate: false };
}

async function readDev() {
  try {
    const raw = await readFile(DEV_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { next: parsed.length + 1, signups: parsed };
    return { next: parsed.next || 1, signups: parsed.signups || [] };
  } catch {
    return { next: 1, signups: [] };
  }
}

async function addToDev({ whatsapp, email, consent }) {
  await mkdir(path.dirname(DEV_FILE), { recursive: true });
  const data = await readDev();
  const existing = data.signups.find(
    (row) => row.whatsapp === whatsapp || row.email === email
  );
  if (existing) return { memberNo: existing.memberNo, duplicate: true };

  const memberNo = data.next;
  data.signups.push({
    memberNo,
    whatsapp,
    email,
    consent,
    createdAt: new Date().toISOString(),
  });
  data.next = memberNo + 1;
  await writeFile(DEV_FILE, JSON.stringify(data, null, 2), "utf8");
  return { memberNo, duplicate: false };
}

export async function addSignup(input) {
  const client = supabase();
  if (client) return addToSupabase(client, input);

  const run = devQueue.then(() => addToDev(input));
  devQueue = run.catch(() => {});
  return run;
}
