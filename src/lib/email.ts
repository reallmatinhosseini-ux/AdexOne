import "server-only";

/**
 * Minimal email sender. Uses Resend over HTTP when RESEND_API_KEY and
 * EMAIL_FROM are set. Otherwise logs to the server console so the OTP is
 * still visible in Vercel logs during setup. No external SDK dependency.
 */
export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Adex ONE <noreply@goadex.com>";

  if (!key) {
    console.warn(`[email] No RESEND_API_KEY — would have sent to ${params.to}: ${params.subject}`);
    if (params.text) console.warn(`[email] body: ${params.text}`);
    return { ok: true as const, delivered: false as const };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(`[email] Resend error ${res.status}: ${body}`);
      return { ok: false as const, error: `Resend ${res.status}` };
    }
    return { ok: true as const, delivered: true as const };
  } catch (e) {
    console.error("[email] send failed", e);
    return { ok: false as const, error: e instanceof Error ? e.message : "send failed" };
  }
}

/* ---------- Templates ---------- */

function brandShell(body: string) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#0a0a0a;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#e8e8e8">
<div style="max-width:480px;margin:0 auto;background:#111;border:1px solid #222;border-radius:12px;padding:28px">
<div style="font-weight:800;letter-spacing:.14em;font-size:14px;color:#fff">ADEX <span style="color:#888">ONE</span></div>
<div style="height:1px;background:#222;margin:20px 0"></div>
${body}
<div style="height:1px;background:#222;margin:24px 0 16px"></div>
<div style="font-size:11px;color:#777">If you didn't request this, you can safely ignore this email.</div>
</div></body></html>`;
}

export function otpEmail(code: string) {
  return {
    subject: `Your Adex ONE verification code: ${code}`,
    html: brandShell(
      `<div style="font-size:14px;color:#aaa;margin-bottom:12px">Enter this code to verify your email:</div>
<div style="font-size:36px;letter-spacing:.3em;font-weight:800;color:#fff;text-align:center;padding:16px 0;background:#161616;border-radius:8px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace">${code}</div>
<div style="font-size:12px;color:#888;margin-top:14px">This code expires in 10 minutes.</div>`
    ),
    text: `Your Adex ONE verification code is: ${code}\n\nThis code expires in 10 minutes.`,
  };
}

export function resetEmail(link: string) {
  return {
    subject: "Reset your Adex ONE password",
    html: brandShell(
      `<div style="font-size:14px;color:#aaa;margin-bottom:12px">Click the button below to set a new password. The link expires in 30 minutes.</div>
<a href="${link}" style="display:inline-block;background:#fff;color:#000;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;font-size:14px">Reset password</a>
<div style="font-size:11px;color:#777;margin-top:16px;word-break:break-all">Or copy this link:<br/>${link}</div>`
    ),
    text: `Reset your Adex ONE password: ${link}\n\nThis link expires in 30 minutes.`,
  };
}
