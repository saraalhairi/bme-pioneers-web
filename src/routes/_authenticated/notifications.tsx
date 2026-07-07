import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Bell, Megaphone, CalendarDays, GraduationCap } from "lucide-react";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "الإشعارات | رواد BME" }] }),
  component: NotificationsPage,
});

type Notif = { id: string; title: string; body: string | null; kind: string; created_at: string; user_id: string | null };

const KIND_ICON: Record<string, any> = { event: CalendarDays, workshop: GraduationCap, info: Megaphone, announcement: Megaphone };

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Notif[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("notifications")
        .select("id,title,body,kind,created_at,user_id")
        .order("created_at", { ascending: false })
        .limit(50);
      setItems((data ?? []) as Notif[]);
    })();
  }, [user]);

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <div className="mt-4 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">الإشعارات</h1>
            <p className="text-sm text-muted-foreground">آخر التنبيهات والإعلانات من الرابطة.</p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Bell className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد إشعارات حالياً</p>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {items.map((n) => {
              const Icon = KIND_ICON[n.kind] || Megaphone;
              return (
                <li key={n.id} className="flex items-start gap-4 rounded-2xl border bg-card p-5 shadow-card">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl brand-gradient text-brand-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-extrabold">{n.title}</h2>
                      <span className="text-[11px] text-muted-foreground">{fmt(n.created_at)}</span>
                    </div>
                    {n.body && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.body}</p>}
                    {n.user_id === null && (
                      <span className="mt-2 inline-flex rounded-full bg-[color:var(--brand-soft)] px-2 py-0.5 text-[10px] font-bold text-brand">إعلان عام</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
