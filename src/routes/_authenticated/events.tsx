import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, CalendarDays, MapPin, QrCode, ClipboardList } from "lucide-react";

export const Route = createFileRoute("/_authenticated/events")({
  head: () => ({ meta: [{ title: "الفعاليات | رواد BME" }] }),
  component: EventsPage,
});

type EventRow = { id: string; title: string; description: string | null; starts_at: string | null; location: string | null };

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function EventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("events").select("*").order("starts_at", { ascending: true });
      setEvents((data ?? []) as EventRow[]);
    })();
  }, []);

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">الفعاليات</h1>
        <p className="mt-2 text-sm text-muted-foreground">استعرض الفعاليات القادمة وسجّل اهتمامك بالمشاركة.</p>

        {events.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <CalendarDays className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد فعاليات حالياً</p>
            <p className="mt-2 text-xs text-muted-foreground">ستُعلَن الفعاليات القادمة قريباً.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <article key={e.id} className="rounded-3xl border bg-card p-6 shadow-card transition hover:-translate-y-1">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl brand-gradient text-brand-foreground">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <h2 className="text-base font-extrabold leading-snug">{e.title}</h2>
                {e.description && <p className="mt-2 text-xs text-muted-foreground line-clamp-3">{e.description}</p>}
                <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                  <p className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {fmt(e.starts_at)}</p>
                  {e.location && <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {e.location}</p>}
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <Link to="/attendance-session" search={{ workshopId: e.id, itemType: "event" }} className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground">
                    <QrCode className="h-3.5 w-3.5" /> بدء جلسة الحضور
                  </Link>
                  <Link to="/attendance-history" search={{ workshopId: e.id, itemType: "event" }} className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground">
                    <ClipboardList className="h-3.5 w-3.5" /> سجل الحضور
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
