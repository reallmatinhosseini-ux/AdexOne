"use client";

import { useRef, useState, useActionState, useEffect } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, AlertCircle, Mail, CheckCircle2 } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import {
  login, register, requestPasswordReset, resetPassword,
  verifyEmailOtp, resendOtp,
  type FormState,
} from "@/app/actions/auth";

function ErrorRow({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[13px] text-[var(--negative)]">
      <AlertCircle size={14} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <Button type="submit" variant="primary" size="lg" className="w-full" disabled={pending}>
      {pending ? <Loader2 size={17} className="animate-spin" /> : label}
    </Button>
  );
}

/* ============ Login ============ */

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, null);
  const [show, setShow] = useState(false);

  return (
    <div>
      <h2 className="text-[26px] font-bold tracking-tight text-text">Welcome back</h2>
      <p className="mt-1.5 text-[14px] text-muted">Sign in to your Adex ONE workspace.</p>

      <form action={action} className="mt-7 space-y-4">
        <ErrorRow message={state?.error} />
        {next && <input type="hidden" name="next" value={next} />}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@email.com" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Label htmlFor="password" className="mb-0">Password</Label>
            <Link href="/forgot-password" className="text-[12.5px] font-medium text-accent hover:underline">Forgot?</Link>
          </div>
          <div className="relative">
            <Input id="password" name="password" type={show ? "text" : "password"} required className="pr-10" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-faint hover:text-text">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <SubmitButton pending={pending} label="Sign in" />
      </form>

      <p className="mt-6 text-center text-[13.5px] text-muted">
        New to Adex ONE?{" "}
        <Link href="/register" className="font-semibold text-accent hover:underline">Create an account</Link>
      </p>
    </div>
  );
}

/* ============ Register ============ */

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(register, null);
  const [show, setShow] = useState(false);

  return (
    <div>
      <h2 className="text-[26px] font-bold tracking-tight text-text">Create your account</h2>
      <p className="mt-1.5 text-[14px] text-muted">We&apos;ll send a 6-digit code to verify your email.</p>

      <form action={action} className="mt-7 space-y-4">
        <ErrorRow message={state?.error} />
        <div>
          <Label htmlFor="rname">Your name</Label>
          <Input id="rname" name="name" required placeholder="Your name" />
        </div>
        <div>
          <Label htmlFor="remail">Email</Label>
          <Input id="remail" name="email" type="email" required placeholder="you@email.com" />
        </div>
        <div>
          <Label htmlFor="rpass">Password</Label>
          <div className="relative">
            <Input id="rpass" name="password" type={show ? "text" : "password"} required placeholder="At least 8 characters" className="pr-10" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-faint hover:text-text">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <label className="flex items-start gap-2.5 text-[12.5px] text-muted">
          <input type="checkbox" required className="mt-0.5 accent-[var(--accent)]" defaultChecked />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        <SubmitButton pending={pending} label="Send verification code" />
      </form>

      <p className="mt-6 text-center text-[13.5px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

/* ============ Verify OTP ============ */

export function VerifyOtpForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(verifyEmailOtp, null);
  const [resendState, resendAction, resendPending] = useActionState<FormState, FormData>(resendOtp, null);
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const value = code.join("");

  useEffect(() => { refs.current[0]?.focus(); }, []);

  function setAt(i: number, v: string) {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[i] = digit;
    setCode(next);
    if (digit && i < 5) refs.current[i + 1]?.focus();
  }

  return (
    <div>
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-soft">
        <Mail size={24} style={{ color: "var(--accent)" }} />
      </div>
      <h2 className="mt-5 text-center text-[24px] font-bold tracking-tight text-text">Check your email</h2>
      <p className="mx-auto mt-2 max-w-sm text-center text-[14px] text-muted">
        We sent a 6-digit code to <span className="font-semibold text-text">{email}</span>. It expires in 10 minutes.
      </p>

      <form action={action} className="mt-7 space-y-4">
        <ErrorRow message={state?.error} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="code" value={value} />
        <div className="flex justify-center gap-2">
          {code.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              value={d}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus();
              }}
              onPaste={(e) => {
                const txt = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
                if (!txt) return;
                e.preventDefault();
                const next = Array.from({ length: 6 }, (_, k) => txt[k] ?? "");
                setCode(next);
                refs.current[Math.min(txt.length, 5)]?.focus();
              }}
              inputMode="numeric"
              maxLength={1}
              className="h-14 w-11 rounded-[var(--radius-md)] border border-border bg-panel-2 text-center text-[20px] font-bold tabular text-text focus:border-[var(--accent)] focus:outline-none"
            />
          ))}
        </div>
        <SubmitButton pending={pending} label="Verify & continue" />
      </form>

      <form action={resendAction} className="mt-5 text-center text-[13px]">
        <input type="hidden" name="email" value={email} />
        <span className="text-muted">Didn&apos;t get it? </span>
        <button type="submit" disabled={resendPending} className="font-semibold text-accent hover:underline disabled:opacity-60">
          {resendPending ? "Sending…" : "Resend code"}
        </button>
        {resendState?.ok && <span className="ml-2 inline-flex items-center gap-1 text-[12.5px] text-[var(--positive)]"><CheckCircle2 size={12} /> Sent</span>}
      </form>
    </div>
  );
}

/* ============ Forgot password ============ */

export function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, null);

  if (state?.ok) {
    return (
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-soft">
          <CheckCircle2 size={24} style={{ color: "var(--accent)" }} />
        </div>
        <h2 className="mt-5 text-[22px] font-bold tracking-tight text-text">Check your inbox</h2>
        <p className="mx-auto mt-2 max-w-xs text-[14px] text-muted">
          If an account exists for that email, we&apos;ve sent a reset link. It expires in 30 minutes.
        </p>
        <Link href="/login"><Button variant="secondary" size="lg" className="mt-6 w-full">Back to sign in</Button></Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-[26px] font-bold tracking-tight text-text">Reset password</h2>
      <p className="mt-1.5 text-[14px] text-muted">Enter your email and we&apos;ll send a reset link.</p>
      <form action={action} className="mt-7 space-y-4">
        <ErrorRow message={state?.error} />
        <div>
          <Label htmlFor="femail">Email</Label>
          <Input id="femail" name="email" type="email" required placeholder="you@email.com" />
        </div>
        <SubmitButton pending={pending} label="Send reset link" />
      </form>
      <p className="mt-6 text-center text-[13.5px] text-muted">
        Remember it? <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

/* ============ Reset password ============ */

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(resetPassword, null);
  const [show, setShow] = useState(false);
  return (
    <div>
      <h2 className="text-[26px] font-bold tracking-tight text-text">Set a new password</h2>
      <p className="mt-1.5 text-[14px] text-muted">Pick something you&apos;ll remember.</p>
      <form action={action} className="mt-7 space-y-4">
        <ErrorRow message={state?.error} />
        <input type="hidden" name="token" value={token} />
        <div>
          <Label htmlFor="newpw">New password</Label>
          <div className="relative">
            <Input id="newpw" name="password" type={show ? "text" : "password"} required placeholder="At least 8 characters" className="pr-10" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-faint hover:text-text">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <SubmitButton pending={pending} label="Save & sign in" />
      </form>
    </div>
  );
}
