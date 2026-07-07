import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Award, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/certificates")({
  head: () => ({ meta: [{ title: "الشهادات | رواد BME" }] }),
  component: CertificatesPage,
});

type Cert = { id: string; title: string; issued_at: string; file_url: string | null };

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function CertificatesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Cert[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("certificates")
        .select("id,title,issued_at,file_url")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: false });
      setItems((data ?? []) as Cert[]);
    })();
  }, [user]);

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">شهاداتي</h1>
        <p className="mt-2 text-sm text-muted-foreground">جميع شهاداتك المعتمدة من الرابطة.</p>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Award className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لم تحصل على شهادات بعد</p>
            <p className="mt-2 text-xs text-muted-foreground">ستظهر شهاداتك هنا بعد إتمام الورش والفعاليات المعتمدة.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {items.map((c) => (
              <article key={c.id} className="flex items-center justify-between rounded-2xl border bg-card p-5 shadow-card">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-extrabold">{c.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">صدرت بتاريخ {fmt(c.issued_at)}</p>
                </div>
                {c.file_url ? (
                  <a
                    href={c.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 rounded-full brand-gradient px-3 py-2 text-xs font-bold text-brand-foreground"
                  >
                    <Download className="h-3.5 w-3.5" /> تحميل
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
