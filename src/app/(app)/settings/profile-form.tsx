"use client";

import { useRef, useState, useTransition } from "react";
import { Check, AlertCircle, Loader2, Camera, ImagePlus, X, Send, AtSign } from "lucide-react";
import { Button, Input, Label, Avatar } from "@/components/ui";
import { updateProfile } from "@/app/actions/user";
import { fileToResizedDataUrl } from "@/lib/image-client";

type Viewer = {
  name: string; handle: string; country: string | null; title: string | null; bio: string | null;
  avatarUrl: string | null; coverUrl: string | null; telegram: string | null; instagram: string | null;
};

export function ProfileForm({ viewer }: { viewer: Viewer }) {
  const [avatar, setAvatar] = useState<string | null>(viewer.avatarUrl);
  const [cover, setCover] = useState<string | null>(viewer.coverUrl);
  const [busy, setBusy] = useState<null | "avatar" | "cover">(null);
  const [state, setState] = useState<{ ok?: boolean; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  async function pick(kind: "avatar" | "cover", file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setState({ error: "Choose an image file." }); return; }
    setBusy(kind); setState(null);
    try {
      const url = await fileToResizedDataUrl(file, kind === "avatar" ? 400 : 1600, kind === "avatar" ? 0.8 : 0.7);
      if (kind === "avatar") setAvatar(url); else setCover(url);
    } catch { setState({ error: "Could not process image." }); }
    finally { setBusy(null); }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("avatarUrl", avatar ?? "");
    fd.set("coverUrl", cover ?? "");
    setState(null);
    start(async () => {
      const r = await updateProfile(null, fd);
      setState(r);
    });
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-5">
      {/* Cover + avatar */}
      <div>
        <Label>Cover & profile picture</Label>
        <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-border">
          <div className="relative h-28 bg-gradient-to-br from-panel-3 to-panel-2 sm:h-32">
            {cover && <img src={cover} alt="Cover" className="h-full w-full object-cover" />}
            <button type="button" onClick={() => coverRef.current?.click()} disabled={busy === "cover"}
              className="absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11.5px] font-medium text-white backdrop-blur transition hover:bg-black/75">
              {busy === "cover" ? <Loader2 size={12} className="animate-spin" /> : <ImagePlus size={12} />} Cover
            </button>
            {cover && (
              <button type="button" onClick={() => setCover(null)} className="absolute right-2 bottom-2 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/75"><X size={13} /></button>
            )}
          </div>
          <div className="flex items-end gap-4 px-4 pb-4">
            <button type="button" onClick={() => avatarRef.current?.click()} className="group relative -mt-8 shrink-0" disabled={busy === "avatar"}>
              <div className="rounded-full border-4 border-panel">
                {avatar ? <img src={avatar} alt="Avatar" className="h-20 w-20 rounded-full object-cover" /> : <Avatar name={viewer.name} size={80} />}
              </div>
              <span className="absolute inset-0 -mt-8 mx-auto grid h-20 w-20 place-items-center rounded-full bg-black/45 text-white opacity-0 transition group-hover:opacity-100">
                {busy === "avatar" ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
              </span>
            </button>
            <div className="pb-1 text-[11.5px] text-muted">Tap the avatar or Cover to upload. Images are auto-compressed.</div>
          </div>
        </div>
        <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick("avatar", e.target.files?.[0] ?? null)} />
        <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick("cover", e.target.files?.[0] ?? null)} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><Label>Display name</Label><Input name="name" defaultValue={viewer.name} required /></div>
        <div><Label>Handle</Label><Input name="handle" defaultValue={viewer.handle} required /></div>
        <div><Label>Country</Label><Input name="country" defaultValue={viewer.country ?? ""} placeholder="e.g. United Kingdom" /></div>
        <div><Label>Headline</Label><Input name="title" defaultValue={viewer.title ?? ""} maxLength={80} placeholder="e.g. Funded Forex Trader" /></div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Telegram</Label>
          <div className="flex items-center rounded-[var(--radius-md)] border border-border bg-panel-2 focus-within:border-[var(--accent)]">
            <span className="pl-3 text-faint"><Send size={14} /></span>
            <span className="pl-1.5 text-[13px] text-faint">t.me/</span>
            <input name="telegram" defaultValue={viewer.telegram ?? ""} placeholder="yourchannel" className="h-10 flex-1 bg-transparent px-1.5 text-[13.5px] text-text focus:outline-none" />
          </div>
        </div>
        <div>
          <Label>Instagram</Label>
          <div className="flex items-center rounded-[var(--radius-md)] border border-border bg-panel-2 focus-within:border-[var(--accent)]">
            <span className="pl-3 text-faint"><AtSign size={14} /></span>
            <span className="pl-1.5 text-[13px] text-faint">@</span>
            <input name="instagram" defaultValue={viewer.instagram ?? ""} placeholder="yourhandle" className="h-10 flex-1 bg-transparent px-1.5 text-[13.5px] text-text focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <Label>Bio</Label>
        <textarea name="bio" rows={3} defaultValue={viewer.bio ?? ""} maxLength={400} placeholder="A short bio shown on your profile."
          className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text focus:border-border-strong focus:outline-none" />
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        {state?.error && <span className="flex items-center gap-1 text-[12.5px] text-[var(--negative)]"><AlertCircle size={13} /> {state.error}</span>}
        {state?.ok && <span className="flex items-center gap-1 text-[12.5px] text-[var(--positive)]"><Check size={13} /> Saved</span>}
        <Button type="submit" variant="primary" disabled={pending || !!busy}>
          {pending ? <Loader2 size={15} className="animate-spin" /> : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
