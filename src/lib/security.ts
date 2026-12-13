import { db } from "@/lib/db";
import { createHmac } from "node:crypto";
let cleanupCounter=0;

export async function allowRequest(key: string, limit: number, windowMs: number) {
  const now = new Date();
  const privacyKey=createHmac("sha256",process.env.AUTH_SECRET||"local-rate-limit-key").update(key).digest("hex");
  const expiresAt=new Date(now.getTime()+windowMs);
  const rows=await db.$queryRaw<Array<{count:number}>>`
    INSERT INTO "RateLimit" ("key","count","expiresAt") VALUES (${privacyKey},1,${expiresAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count"=CASE WHEN "RateLimit"."expiresAt" <= ${now} THEN 1 ELSE "RateLimit"."count"+1 END,
      "expiresAt"=CASE WHEN "RateLimit"."expiresAt" <= ${now} THEN ${expiresAt} ELSE "RateLimit"."expiresAt" END
    RETURNING "count"
  `;
  if(++cleanupCounter%250===0)void db.rateLimit.deleteMany({where:{expiresAt:{lt:now}}}).catch(()=>{});
  return Number(rows[0]?.count ?? limit+1)<=limit;
}

export async function verifyTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== "production";
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, cache: "no-store",signal:AbortSignal.timeout(5_000) });
  if (!response.ok) return false;
  const result = await response.json() as { success?: boolean };
  return result.success === true;
}

export async function sendNotification(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_EMAIL;
  const from = process.env.MAIL_FROM;
  if (!key || !to || !from) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }), cache: "no-store",signal:AbortSignal.timeout(5_000)
  });
  if (!response.ok) throw new Error("Notification delivery failed");
}

