"use client";

import { useActionState } from "react";
import { Check, AlertCircle, Loader2 } from "lucide-react";
import { Button, Input, Label, Avatar } from "@/components/ui";
import { updateProfile, type ProfileResult } from "@/app/actions/user";

type Viewer = {
  name: string;
  handle: string;
  country: string | null;
  title: string | null;
  bio: string | null;
};

export function ProfileForm({ viewer }: { viewer: Viewer }) {
  const [state, action, pending] = useActionState<ProfileResult, FormData>(updateProfile, null);

  return (
    <form action={action} className="mt-5 space-y-4">
      <div className="flex items-center gap-4">
        <Avatar name={viewer.name} size={64} />
        <div className="text-[11.5px] text-faint">Avatar upload coming soon</div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><Label>Display name</Label><Input name="name" defaultValue={viewer.name} required /></div>
        <div><Label>Handle</Label><Input name="handle" defaultValue={viewer.handle} required /></div>
        <div><Label>Country</Label><Input name="country" defaultValue={viewer.country ?? ""} placeholder="e.g. United Kingdom" /></div>
        <div><Label>Headline</Label><Input name="title" defaultValue={viewer.title ?? ""} maxLength={80} placeholder="e.g. Funded Forex Trader" /></div>
      </div>
      <div>
        <Label>Bio</Label>
        <textarea name="bio" rows={3} defaultValue={viewer.bio ?? ""} maxLength={400} placeholder="A short bio shown on your profile."
          className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text focus:border-border-strong focus:outline-none" />
      </div>
      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        {state?.error && <span className="flex items-center gap-1 text-[12.5px] text-[var(--negative)]"><AlertCircle size={13} /> {state.error}</span>}
        {state?.ok && <span className="flex items-center gap-1 text-[12.5px] text-[var(--positive)]"><Check size={13} /> Saved</span>}
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? <Loader2 size={15} className="animate-spin" /> : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
