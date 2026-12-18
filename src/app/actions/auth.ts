"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { createSession, destroySession, hashPassword, verifyPassword, requireUser } from "@/lib/auth";

export type FormState = { ok: boolean; error?: string } | null;

const DEMO_NOTICE = "This is a demo build. Add DATABASE_URL in Vercel → Settings → Environment Variables to enable sign up.";

const RegisterSchema = z.object({
  email: z.string().email("Please enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  name: z.string().min(2, "Name is required.").max(80),
});

function handleFromEmail(email: string) {
  return email.split("@")[0].replace(/[^a-z0-9]/gi, "_").toLowerCase().slice(0, 24) + "_" + Math.random().toString(36).slice(2, 6);
}

/** REGISTER — real user creation, password hashed with bcrypt, auto-signin. */
export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  if (env.demo) return { ok: false, error: DEMO_NOTICE };
  const parsed = RegisterSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const { email, password, name } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return { ok: false, error: "An account with this email already exists." };

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      name,
      handle: handleFromEmail(email),
      passwordHash: await hashPassword(password),
    },
  });
  await createSession(user.id);
  redirect("/onboarding");
}

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required."),
});

/** LOGIN — verifies bcrypt hash, rotates session. */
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

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  const next = sanitizeNext(String(formData.get("next") ?? ""));
  redirect(next ?? (user.onboardingComplete ? "/dashboard" : "/onboarding"));
}

/** Only allow same-origin relative paths as "next" destination. */
function sanitizeNext(raw: string): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.startsWith("/login") || raw.startsWith("/register") || raw.startsWith("/forgot")) return null;
  return raw;
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/* ------------- Password reset scaffolding (needs email provider) ------------- */

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").toLowerCase();
  if (!email) return { ok: false, error: "Please enter your email." };
  const user = await prisma.user.findUnique({ where: { email } });
  // Always return ok to avoid leaking existence.
  if (user) {
    const token = (await import("node:crypto")).randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        email,
        token,
        type: "PASSWORD_RESET",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    // TODO: send email with reset link `/reset-password?token=${token}` when Resend/SMTP is configured.
  }
  return { ok: true };
}

/* ------------- Onboarding ------------- */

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

/** Mark onboarding done and send to the guided tour. */
export async function finishOnboardingWithTour() {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { onboardingComplete: true } });
  redirect("/dashboard?tour=1");
}
