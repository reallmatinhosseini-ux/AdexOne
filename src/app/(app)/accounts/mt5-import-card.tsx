"use client";

import { useRef, useState, useTransition } from "react";
import { Upload, FileText, Check, AlertCircle, Loader2 } from "lucide-react";
import { Card, Button } from "@/components/ui";
import { importMt5Report } from "@/app/actions/mt5-import";

type Account = { id: string; login: string; broker: string };

type Result =
  | { kind: "ok"; inserted: number; skipped: number; scanned: number }
  | { kind: "err"; message: string };

export function Mt5ImportCard({ accounts }: { accounts: Account[] }) {
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [accountId, setAccountId] = useState<string>("");
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement | null>(null);

  function pick(f: File | null) {
    setResult(null);
    setFile(f);
  }

  function submit() {
    if (!file) return;
    setResult(null);
    const fd = new FormData();
    fd.set("file", file);
    if (accountId) fd.set("accountId", accountId);
    start(async () => {
      try {
        const r = await importMt5Report(fd);
        if (r.ok) {
          setResult({ kind: "ok", inserted: r.inserted, skipped: r.skipped, scanned: r.scanned });
          setFile(null);
          if (inputRef.current) inputRef.current.value = "";
        } else {
          setResult({ kind: "err", message: r.error });
        }
      } catch (e) {
        setResult({ kind: "err", message: e instanceof Error ? e.message : "Import failed." });
      }
    });
  }

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[14px] font-semibold text-text">Import MT5 report</div>
          <p className="mt-1 text-[12.5px] text-muted">
            In MT5 Terminal → History tab → right-click → <b>Save As Report</b> (HTML) or <b>Export to CSV</b>.
            Drop the file here.
          </p>
        </div>
        <FileText size={18} className="shrink-0 text-muted" />
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) pick(f);
        }}
        className={[
          "mt-4 flex flex-col items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed px-5 py-10 text-center transition",
          drag ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-border bg-panel-2",
        ].join(" ")}
      >
        <Upload size={22} className="text-muted" />
        {file ? (
          <>
            <div className="mt-3 text-[13px] font-semibold text-text">{file.name}</div>
            <div className="mt-0.5 text-[11.5px] text-muted">{Math.round(file.size / 1024)} KB</div>
          </>
        ) : (
          <>
            <div className="mt-3 text-[13px] font-semibold text-text">Drop your MT5 report here</div>
            <div className="mt-0.5 text-[11.5px] text-muted">HTML or CSV · up to 10 MB</div>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".html,.htm,.csv,.txt"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={() => inputRef.current?.click()}
        >
          Choose file
        </Button>
      </div>

      {accounts.length > 0 && (
        <div className="mt-4">
          <label className="mb-1.5 block text-[12px] font-medium text-text">Append to account (optional)</label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">— Create a new MT5 import account —</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.broker} · {a.login}</option>
            ))}
          </select>
        </div>
      )}

      {result?.kind === "ok" && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-[var(--positive)]/40 bg-[var(--positive-soft)] px-3 py-2 text-[12.5px] text-[var(--positive)]">
          <Check size={14} className="mt-0.5 shrink-0" />
          <div>
            Imported <b>{result.inserted}</b> trade{result.inserted === 1 ? "" : "s"}.{" "}
            {result.skipped > 0 && <>Skipped {result.skipped} already-imported row{result.skipped === 1 ? "" : "s"}.</>}
            {" "}Scanned {result.scanned} rows.
          </div>
        </div>
      )}
      {result?.kind === "err" && (
        <div className="mt-4 flex items-start gap-2 rounded-md border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[12.5px] text-[var(--negative)]">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {result.message}
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <Button variant="primary" size="sm" disabled={!file || pending} onClick={submit} className="gap-1.5">
          {pending ? <><Loader2 size={13} className="animate-spin" /> Importing…</> : <><Upload size={13} /> Import trades</>}
        </Button>
      </div>
    </Card>
  );
}
