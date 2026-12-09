import { NextResponse } from "next/server";
import { FORM_COOKIE } from "../../../lib/config";
import { normaliseEmail, normaliseWhatsApp, memberLabel } from "../../../lib/phone";
import { addSignup } from "../../../lib/store";
import { verifyFormToken } from "../../../lib/form-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STYLE = `
@font-face{font-family:Archivo;src:url("/fonts/archivo-latin.woff2") format("woff2");font-weight:400 700;font-display:swap}
:root{--ink:#f4f0e8;--paper:#0b0a09;--raised:#161411;--crimson:#e0445a;--ash:#b8b0a3;--rule:#3a352e}
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}
.card{width:min(420px,100%);padding:32px;background:var(--raised);border:1px solid var(--rule);box-shadow:0 24px 60px rgba(0,0,0,.55)}
.mark{width:120px;height:auto;margin-bottom:18px}
h1{margin:0 0 6px;font-family:Archivo,system-ui,sans-serif;font-size:1.8rem;font-weight:600;letter-spacing:-.03em}
p{margin:0 0 16px;font-size:14px;color:var(--ash)}
.stamp{display:grid;gap:2px;width:max-content;min-width:190px;margin:8px 0 20px;padding:14px 16px 12px;border:2px solid var(--crimson);outline:1px solid var(--crimson);outline-offset:3px;color:var(--crimson);font-family:Archivo,system-ui,sans-serif}
.stamp span:first-child{font-size:10px;font-weight:600;letter-spacing:.18em;text-transform:uppercase}
.stamp span:nth-child(2){font-size:3.2rem;font-weight:600;line-height:.92;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.stamp span:last-child{margin-top:4px;color:var(--ink);font-family:system-ui,sans-serif;font-size:12px}
a{display:inline-block;color:var(--ink);font-weight:500;text-decoration:none;border-bottom:1px solid var(--ink);padding-bottom:2px}
a:hover{color:var(--crimson);border-color:var(--crimson)}
`;

function page({ title, heading, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<link rel="icon" href="/icon.svg" sizes="any" type="image/svg+xml" />
<title>${title} — SQUAD</title>
<style>${STYLE}</style>
</head>
<body>
<main class="card">
<img class="mark" src="/squad-mark.svg" alt="SQUAD" width="120" height="73" />
<h1>${heading}</h1>
${body}
</main>
</body>
</html>`;
}

function html(body, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function failure(json, message, status) {
  if (json) return NextResponse.json({ ok: false, message }, { status });
  return html(
    page({
      title: "That did not go through",
      heading: "That did not go through.",
      body: `<p>${message}</p><a href="/waitlist">Back to the form</a>`,
    }),
    status
  );
}

function successPage({ member, duplicate }) {
  return page({
    title: duplicate ? "Already on the list" : "You're in",
    heading: duplicate ? "You're already on the list." : "You're in.",
    body: `<div class="stamp"><span>Member</span><span>${member}</span><span>Keep this number.</span></div>
<p>We’ll message this WhatsApp number when Drop 001 opens.</p>
<a href="/waitlist">Back to the list</a>`,
  });
}

async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    return { body: await request.json(), json: true };
  }
  const form = await request.formData();
  return { body: Object.fromEntries(form.entries()), json: false };
}

function wantsJson(request) {
  return (request.headers.get("accept") || "").includes("application/json");
}

export async function POST(request) {
  let parsed;
  try {
    parsed = await readBody(request);
  } catch {
    return NextResponse.json({ ok: false, message: "Could not read that form." }, { status: 400 });
  }

  const { body } = parsed;
  const json = parsed.json || wantsJson(request);

  // Hidden field: people never see it, so any value means a bot filled the form.
  const honeypot = typeof body.company === "string" ? body.company.trim() : "";
  if (honeypot) {
    return failure(json, "We could not accept that. Please reload and try again.", 400);
  }

  // The proxy stamps a start time in a cookie when it serves the form.
  const check = await verifyFormToken(request.cookies.get(FORM_COOKIE)?.value);
  if (!check.ok) {
    return failure(
      json,
      check.reason === "fast"
        ? "Please take a moment, then try again."
        : "Please reload the page and try again.",
      400
    );
  }

  const whatsapp = normaliseWhatsApp(body.whatsapp);
  const email = normaliseEmail(body.email);
  const consent = body.consent === true || body.consent === "true" || body.consent === "on";

  const errors = {};
  if (!whatsapp) errors.whatsapp = "Enter a Nigerian mobile number, for example 0803 123 4567.";
  if (!email) errors.email = "Enter an email address we can reach you on.";
  if (!consent) errors.consent = "Please agree to drop notifications.";

  if (Object.keys(errors).length) {
    if (!json) {
      return html(
        page({
          title: "Check the form",
          heading: "That did not go through.",
          body: `<p>Check the number, the email and the consent box, then try again.</p><a href="/waitlist">Back to the form</a>`,
        }),
        400
      );
    }
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  try {
    const result = await addSignup({ whatsapp, email, consent });

    if (!json) {
      return html(
        successPage({
          member: memberLabel(result.memberNo),
          duplicate: result.duplicate,
        })
      );
    }

    return NextResponse.json({
      ok: true,
      memberNo: result.memberNo,
      member: memberLabel(result.memberNo),
      duplicate: result.duplicate,
    });
  } catch (error) {
    console.error("waitlist signup failed", {
      code: error?.code,
      message: error?.message,
      details: error?.details,
      hint: error?.hint,
    });
    if (!json) {
      return html(
        page({
          title: "Try again",
          heading: "That did not go through.",
          body: `<p>We could not save that just now. Please try again.</p><a href="/waitlist">Back to the form</a>`,
        }),
        503
      );
    }
    return NextResponse.json(
      { ok: false, message: "We could not save that just now. Please try again." },
      { status: 503 }
    );
  }
}
