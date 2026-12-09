export function normaliseWhatsApp(input) {
  if (typeof input !== "string") return null;
  const digits = input.replace(/\D/g, "");
  if (!digits) return null;

  let local = digits;

  if (local.startsWith("234")) {
    local = local.slice(3);
  }

  if (local.startsWith("0") && local.length === 11) {
    local = local.slice(1);
  }

  // Tolerate +234 (0) 803...
  if (local.startsWith("0") && local.length === 11) {
    local = local.slice(1);
  }

  if (!/^[789]\d{9}$/.test(local)) return null;

  return `+234${local}`;
}

export function normaliseEmail(input) {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  if (email.length > 254) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  return email;
}

export function memberLabel(memberNo) {
  return String(memberNo).padStart(4, "0");
}
