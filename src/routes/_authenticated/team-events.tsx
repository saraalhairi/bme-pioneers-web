import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Briefcase, Lock, CalendarDays } from "lucide-react";

export const Route = createFileRoute("/_authenticated/team-events")({
  head: () => ({ meta: [{ title: "مشاركاتي في الفعاليات | رواد BME" }] }),
  component: TeamEventsPage,
});

type Participation = {
  id: string;
  team: string | null;
  role: string | null;
  status: string;
  notes: string | null;
  events: { id: string; title: string; starts_at: string | null; location: string | null } | null;
};

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function TeamEventsPage() {
  const { user, role, loading } = useAuth();
  const [items, setItems] = useState<Participation[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("event_participations")
        .select("id, team, role, status, notes, events(id,title,starts_at,location)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setItems((data ?? []) as any);
    })();
  }, [user]);

  if (loading) {
    return <PageShell><div className="py-24 text-center text-muted-foreground">جارٍ التحميل…</div></PageShell>;
  }

  if (role !== "core" && role !== "leader") {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border bg-card p-10 shadow-soft">
            <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-extrabold">قسم خاص بأعضاء الفريق الأساسي</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              تظهر هنا مشاركات أعضاء الفريق في تنظيم الفعاليات وأدوارهم فيها.
            </p>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">مشاركاتي في الفعاليات</h1>
        <p className="mt-2 text-sm text-muted-foreground">جميع مشاركاتك داخل فعاليات الرابطة ودورك في كل منها.</p>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Briefcase className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد مشاركات بعد</p>
            <p className="mt-2 text-xs text-muted-foreground">ستظهر مشاركاتك هنا بعد إسنادها من قبل قائد الفريق.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {items.map((p) => (
              <article key={p.id} className="rounded-2xl border bg-card p-5 shadow-card">
                <h2 className="text-sm font-extrabold">{p.events?.title || "فعالية"}</h2>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <CalendarDays className="h-3 w-3" /> {fmt(p.events?.starts_at)}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <Cell label="الفريق" value={p.team || "—"} />
                  <Cell label="الدور" value={p.role || "—"} />
                  <Cell label="الحالة" value={statusLabel(p.status)} />
                  <Cell label="المكان" value={p.events?.location || "—"} />
                </div>
                {p.notes ? <p className="mt-3 text-xs text-muted-foreground">{p.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}

function statusLabel(s: string) {
  if (s === "confirmed") return "مؤكَّدة";
  if (s === "pending") return "بانتظار التأكيد";
  if (s === "completed") return "مكتملة";
  return s;
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[color:var(--brand-soft)] p-2">
      <p className="text-[10px] text-brand">{label}</p>
      <p className="mt-0.5 truncate font-bold">{value}</p>
    </div>
  );
}
