"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { randomBytes, randomInt } from "node:crypto";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import {
  createSession, destroySession, hashPassword, verifyPassword, requireUser,
} from "@/lib/auth";
import { sendEmail, otpEmail, resetEmail } from "@/lib/email";

export type FormState = { ok: boolean; error?: string; email?: string } | null;

const DEMO_NOTICE = "This is a demo build. Add DATABASE_URL in Vercel → Settings → Environment Variables to enable sign up.";

function handleFromEmail(email: string) {
  return email.split("@")[0].replace(/[^a-z0-9]/gi, "_").toLowerCase().slice(0, 24) + "_" + Math.random().toString(36).slice(2, 6);
}

function newOtp() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/* ============ Register ============
   1) validate + create user (unverified)
   2) issue 6-digit OTP in VerificationToken (type EMAIL_VERIFY_OTP)
   3) email it
   4) redirect to /register/verify?email=…
   No session is created until the OTP is verified. */

const RegisterSchema = z.object({
  email: z.string().email("Please enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  name: z.string().min(2, "Name is required.").max(80),
});

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const parsed = RegisterSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.emailVerified) return { ok: false, error: "An account with this email already exists." };
    // Resend OTP for an unverified account instead of erroring.
    await issueOtp(existing.id, email);
    redirect(`/register/verify?email=${encodeURIComponent(email)}`);
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name,
      handle: handleFromEmail(email),
      passwordHash: await hashPassword(parsed.data.password),
      emailVerified: null,
    },
  });
  await issueOtp(user.id, email);
  redirect(`/register/verify?email=${encodeURIComponent(email)}`);
}

async function issueOtp(userId: string, email: string) {
  // Invalidate any previous codes for this email.
  await prisma.verificationToken.deleteMany({
    where: { email, type: "EMAIL_VERIFY_OTP" },
  });
  const code = newOtp();
  await prisma.verificationToken.create({
    data: {
      userId,
      email,
      token: code,
      type: "EMAIL_VERIFY_OTP",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });
  const tpl = otpEmail(code);
  await sendEmail({ to: email, ...tpl });
}

/* ============ Verify OTP ============ */

const VerifySchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code."),
});

export async function verifyEmailOtp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const parsed = VerifySchema.safeParse({
    email: String(formData.get("email") ?? "").toLowerCase(),
    code: String(formData.get("code") ?? "").trim(),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { email, code } = parsed.data;

  const row = await prisma.verificationToken.findFirst({
    where: { email, type: "EMAIL_VERIFY_OTP", token: code },
  });
  if (!row) return { ok: false, error: "Invalid code. Try again or resend." };
  if (row.expiresAt < new Date()) {
    await prisma.verificationToken.delete({ where: { id: row.id } }).catch(() => {});
    return { ok: false, error: "This code has expired. Please resend." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { ok: false, error: "Account not found." };

  // Sequential single queries (no $transaction — Vercel/Neon HTTP can't open the
  // WebSocket interactive transactions need).
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: new Date(), lastLoginAt: new Date() },
  });
  await prisma.verificationToken.deleteMany({ where: { email, type: "EMAIL_VERIFY_OTP" } });
  await createSession(user.id);
  redirect(user.onboardingComplete ? "/dashboard" : "/onboarding");
}

export async function resendOtp(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const email = String(formData.get("email") ?? "").toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { ok: true, email }; // don't leak existence
  if (user.emailVerified) return { ok: false, error: "This email is already verified. Please sign in." };
  await issueOtp(user.id, email);
  return { ok: true, email };
}

/* ============ Login ============
   Requires verified email. If unverified, re-issue OTP and bounce to verify. */

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required."),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, error: "Please enter a valid email and password." };

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !user.passwordHash) return { ok: false, error: "Invalid email or password." };

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return { ok: false, error: "Invalid email or password." };

  if (!user.emailVerified) {
    await issueOtp(user.id, user.email);
    redirect(`/register/verify?email=${encodeURIComponent(user.email)}`);
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  const next = sanitizeNext(String(formData.get("next") ?? ""));
  redirect(next ?? (user.onboardingComplete ? "/dashboard" : "/onboarding"));
}

function sanitizeNext(raw: string): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.startsWith("/login") || raw.startsWith("/register") || raw.startsWith("/forgot") || raw.startsWith("/reset")) return null;
  return raw;
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/* ============ Forgot / Reset password ============ */

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const email = String(formData.get("email") ?? "").toLowerCase();
  if (!email) return { ok: false, error: "Please enter your email." };
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    await prisma.verificationToken.deleteMany({ where: { email, type: "PASSWORD_RESET" } });
    const token = randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        email,
        token,
        type: "PASSWORD_RESET",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://goadex.com";
    const link = `${base}/reset-password?token=${token}`;
    const tpl = resetEmail(link);
    await sendEmail({ to: email, ...tpl });
  }
  // Always return ok to avoid leaking account existence.
  return { ok: true };
}

const ResetSchema = z.object({
  token: z.string().min(16),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const parsed = ResetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const row = await prisma.verificationToken.findFirst({
    where: { token: parsed.data.token, type: "PASSWORD_RESET" },
  });
  if (!row) return { ok: false, error: "This reset link is invalid or has already been used." };
  if (row.expiresAt < new Date()) {
    await prisma.verificationToken.delete({ where: { id: row.id } }).catch(() => {});
    return { ok: false, error: "This reset link has expired. Request a new one." };
  }

  const user = await prisma.user.findUnique({ where: { email: row.email } });
  if (!user) return { ok: false, error: "Account not found." };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(parsed.data.password),
      emailVerified: user.emailVerified ?? new Date(),
    },
  });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  await prisma.verificationToken.deleteMany({ where: { email: row.email, type: "PASSWORD_RESET" } });
  await createSession(user.id);
  redirect("/dashboard");
}

/* ============ Onboarding ============ */

const OnboardingSchema = z.object({
  country: z.string().optional(),
  experience: z.string().optional(),
  title: z.string().optional(),
  bio: z.string().max(400).optional(),
  visibility: z.enum(["PUBLIC", "PRIVATE"]).optional(),
});

export async function completeOnboarding(formData?: FormData) {
  const user = await requireUser();
  const data = formData ? OnboardingSchema.parse(Object.fromEntries(formData)) : {};
  await prisma.user.update({
    where: { id: user.id },
    data: { ...data, onboardingComplete: true },
  });
  redirect("/dashboard");
}

export async function finishOnboardingWithTour() {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { onboardingComplete: true } });
  redirect("/dashboard?tour=1");
}
