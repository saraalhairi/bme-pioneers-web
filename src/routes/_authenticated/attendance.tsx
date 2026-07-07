import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, ClipboardList, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/attendance")({
  head: () => ({ meta: [{ title: "سجل الحضور | رواد BME" }] }),
  component: AttendancePage,
});

type Row = {
  id: string;
  attended_at: string;
  workshops: { title: string } | null;
};

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function AttendancePage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("workshop_attendance")
        .select("id, attended_at, workshops(title)")
        .eq("user_id", user.id)
        .order("attended_at", { ascending: false });
      setRows((data ?? []) as any);
    })();
  }, [user]);

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">سجل الحضور</h1>
        <p className="mt-2 text-sm text-muted-foreground">جميع الورش والفعاليات التي حضرتها (يُسجَّل تلقائياً بمسح كود QR).</p>

        {rows.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <ClipboardList className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا يوجد سجل حضور بعد</p>
            <p className="mt-2 text-xs text-muted-foreground">سيتم تسجيل حضورك تلقائياً عند مسح كود QR في الفعاليات والورش.</p>
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border bg-card shadow-card">
            <table className="w-full text-right text-sm">
              <thead className="bg-[color:var(--brand-soft)] text-brand">
                <tr>
                  <th className="p-4 font-bold">الورشة</th>
                  <th className="p-4 font-bold">التاريخ</th>
                  <th className="p-4 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-4 font-semibold">{r.workshops?.title || "—"}</td>
                    <td className="p-4 text-muted-foreground">{fmt(r.attended_at)}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" /> حضر
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageShell>
  );
}
