import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, ClipboardList, CheckCircle2, Lock, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/quizzes")({
  head: () => ({ meta: [{ title: "الاختبارات | رواد BME" }] }),
  component: QuizzesPage,
});

type Assignment = {
  id: string;
  quiz_id: string;
  assigned_at: string;
  quizzes: { id: string; title: string; description: string | null; due_at: string | null } | null;
};
type Attempt = { quiz_id: string; score: number | null; completed_at: string };

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function QuizzesPage() {
  const { user, role, loading } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [a, at] = await Promise.all([
        supabase
          .from("quiz_assignments")
          .select("id, quiz_id, assigned_at, quizzes(id,title,description,due_at)")
          .eq("user_id", user.id)
          .order("assigned_at", { ascending: false }),
        supabase.from("quiz_attempts").select("quiz_id,score,completed_at").eq("user_id", user.id),
      ]);
      setAssignments((a.data ?? []) as any);
      setAttempts((at.data ?? []) as any);
      setBusy(false);
    })();
  }, [user]);

  if (loading) {
    return <PageShell><div className="py-24 text-center text-muted-foreground">جارٍ التحميل…</div></PageShell>;
  }

  if (role === "user") {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border bg-card p-10 shadow-soft">
            <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-extrabold">الاختبارات متاحة للأعضاء فقط</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              يخصّص الأدمن اختبارات لأعضاء العضوية الطلابية والأساسية لقياس تقدمهم.
            </p>
          </div>
        </section>
      </PageShell>
    );
  }

  const completedIds = new Set(attempts.map((a) => a.quiz_id));
  const completedCount = attempts.length;
  const pendingCount = assignments.filter((a) => !completedIds.has(a.quiz_id)).length;

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">اختباراتي</h1>
        <p className="mt-2 text-sm text-muted-foreground">الاختبارات التي خصّصها لك الأدمن.</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 text-center shadow-card">
            <p className="text-xs text-muted-foreground">المجموع</p>
            <p className="mt-1 text-2xl font-extrabold">{assignments.length}</p>
          </div>
          <div className="rounded-2xl border bg-card p-5 text-center shadow-card">
            <p className="text-xs text-muted-foreground">المكتمل</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600">{completedCount}</p>
          </div>
          <div className="rounded-2xl border bg-card p-5 text-center shadow-card">
            <p className="text-xs text-muted-foreground">قيد الانتظار</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{pendingCount}</p>
          </div>
        </div>

        {busy ? (
          <p className="mt-10 text-center text-muted-foreground">جارٍ التحميل…</p>
        ) : assignments.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <ClipboardList className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد اختبارات حالياً</p>
            <p className="mt-2 text-xs text-muted-foreground">ستظهر الاختبارات هنا بمجرد تخصيصها لك.</p>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {assignments.map((a) => {
              const done = completedIds.has(a.quiz_id);
              return (
                <li key={a.id} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-5 shadow-card">
                  <div className="min-w-0">
                    <h2 className="text-sm font-extrabold">{a.quizzes?.title || "اختبار"}</h2>
                    {a.quizzes?.description ? (
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{a.quizzes.description}</p>
                    ) : null}
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" /> آخر موعد: {fmt(a.quizzes?.due_at || null)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${done ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                    {done ? (<><CheckCircle2 className="me-1 inline h-3 w-3" /> مكتمل</>) : "قيد الانتظار"}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
