"use client";

import { useState, useActionState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { login, register, requestPasswordReset, type FormState } from "@/app/actions/auth";

function SocialRow() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        { n: "Google", d: "M12 11v2.8h3.9c-.2 1-1.4 3-3.9 3-2.4 0-4.3-2-4.3-4.4S9.6 8 12 8c1.3 0 2.2.6 2.7 1l1.9-1.9C15.4 5.9 13.9 5.3 12 5.3 8.3 5.3 5.3 8.3 5.3 12s3 6.7 6.7 6.7c3.9 0 6.4-2.7 6.4-6.5 0-.5 0-.8-.1-1.2H12z" },
        { n: "Apple", d: "M14.9 12.2c0-1.9 1.5-2.8 1.6-2.9-.9-1.3-2.2-1.5-2.7-1.5-1.2-.1-2.2.7-2.8.7-.6 0-1.5-.7-2.4-.666-1.2 0-2.4.7-3 1.8-1.3 2.2-.3 5.5.9 7.3.6.9 1.3 1.9 2.2 1.8.9 0 1.2-.6 2.3-.6s1.4.6 2.3.55c1 0 1.6-.9 2.2-1.8.7-1 .95-2 .97-2-.02 0-1.87-.72-1.87-2.95z" },
      ].map((s) => (
        <button
          key={s.n}
          type="button"
          disabled
          title="Social login — coming soon"
          className="flex h-10 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-border bg-panel-2 text-[13.5px] font-medium text-text opacity-60 transition-colors"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" className="text-text-2">
            <path d={s.d} />
          </svg>
          {s.n}
        </button>
      ))}
    </div>
  );
}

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

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, null);
  const [show, setShow] = useState(false);

  return (
    <div>
      <h2 className="text-[26px] font-bold tracking-tight text-text">Welcome back</h2>
      <p className="mt-1.5 text-[14px] text-muted">Sign in to your Adex ONE workspace.</p>

      <div className="mt-7"><SocialRow /></div>
      <div className="my-6 flex items-center gap-3 text-[12px] text-faint">
        <div className="h-px flex-1 bg-border" />or continue with email<div className="h-px flex-1 bg-border" />
      </div>

      <form action={action} className="space-y-4">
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

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(register, null);
  const [show, setShow] = useState(false);

  return (
    <div>
      <h2 className="text-[26px] font-bold tracking-tight text-text">Create your account</h2>
      <p className="mt-1.5 text-[14px] text-muted">Start journaling with an edge in under a minute.</p>

      <div className="mt-7"><SocialRow /></div>
      <div className="my-6 flex items-center gap-3 text-[12px] text-faint">
        <div className="h-px flex-1 bg-border" />or sign up with email<div className="h-px flex-1 bg-border" />
      </div>

      <form action={action} className="space-y-4">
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
        <SubmitButton pending={pending} label="Create account" />
      </form>

      <p className="mt-6 text-center text-[13.5px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, null);

  if (state?.ok) {
    return (
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-soft">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M5 12l4.5 4.5L19 7" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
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
