import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, ClipboardList, Lock, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/team-tasks")({
  head: () => ({ meta: [{ title: "المهام القادمة | رواد BME" }] }),
  component: TeamTasksPage,
});

type Task = {
  id: string;
  title: string;
  details: string | null;
  role: string | null;
  due_at: string | null;
  status: string;
  events: { id: string; title: string } | null;
};

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function TeamTasksPage() {
  const { user, role, loading } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("tasks")
        .select("id,title,details,role,due_at,status, events(id,title)")
        .eq("assignee_id", user.id)
        .order("due_at", { ascending: true });
      setTasks((data ?? []) as any);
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
            <h1 className="text-xl font-extrabold">المهام مخصّصة لأعضاء الفريق الأساسي</h1>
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
        <h1 className="mt-4 text-3xl font-extrabold">المهام القادمة</h1>
        <p className="mt-2 text-sm text-muted-foreground">المهام المُسندة إليك في الفعاليات.</p>

        {tasks.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <ClipboardList className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد مهام حالياً</p>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {tasks.map((t) => (
              <li key={t.id} className="rounded-2xl border bg-card p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold">{t.title}</h2>
                  <span className="rounded-full bg-[color:var(--brand-soft)] px-3 py-1 text-[11px] font-bold text-brand">
                    {statusLabel(t.status)}
                  </span>
                </div>
                {t.events?.title && (
                  <p className="mt-2 text-xs text-muted-foreground">الفعالية: {t.events.title}</p>
                )}
                {t.role && <p className="mt-1 text-xs text-muted-foreground">الدور: {t.role}</p>}
                {t.details && <p className="mt-2 text-xs leading-relaxed">{t.details}</p>}
                <p className="mt-3 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" /> آخر موعد: {fmt(t.due_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}

function statusLabel(s: string) {
  if (s === "pending") return "قيد التنفيذ";
  if (s === "done") return "مكتملة";
  if (s === "cancelled") return "ملغاة";
  return s;
}
