import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

export function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        required
        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-[color:var(--brand)]/20"
      />
    </label>
  );
}

export function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <textarea
        value={value}
        onChange={onChange}
        required
        rows={4}
        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-[color:var(--brand)]/20"
      />
    </label>
  );
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <select
        value={value}
        onChange={onChange}
        required
        className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-[color:var(--brand)]/20"
      >
        <option value="" disabled>اختر…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

export function SuccessCard({ title, message }: { title: string; message: string }) {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-3xl border bg-card p-10 shadow-soft">
        <div className="mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[color:var(--accent2)] text-white">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
        <Link to="/" className="mt-7 inline-flex items-center gap-2 rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft transition hover:opacity-95">
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </section>
  );
}
