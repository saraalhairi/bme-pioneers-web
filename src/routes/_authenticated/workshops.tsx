import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, GraduationCap, Users, Clock, CalendarDays, MapPin, CheckCircle2, QrCode, ClipboardList } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workshops")({
  head: () => ({ meta: [{ title: "الورش | رواد BME" }] }),
  component: WorkshopsPage,
});

type Workshop = {
  id: string;
  title: string;
  description: string | null;
  level: string | null;
  duration: string | null;
  instructor: string | null;
  starts_at: string | null;
  location: string | null;
  points_reward: number;
  status: string;
};

function fmt(d?: string | null) {
  if (!d) return "—";
  try { return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d)); } catch { return d; }
}

function WorkshopsPage() {
  const { user } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [registered, setRegistered] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const w = await supabase.from("workshops").select("*").order("starts_at", { ascending: true });
      setWorkshops((w.data ?? []) as Workshop[]);
      if (user) {
        const r = await supabase.from("workshop_registrations").select("workshop_id").eq("user_id", user.id);
        setRegistered(new Set((r.data ?? []).map((x) => x.workshop_id)));
      }
    })();
  }, [user]);

  const toggleReg = async (wid: string) => {
    if (!user) return;
    setBusy(wid);
    if (registered.has(wid)) {
      await supabase.from("workshop_registrations").delete().eq("user_id", user.id).eq("workshop_id", wid);
      const next = new Set(registered);
      next.delete(wid);
      setRegistered(next);
    } else {
      await supabase.from("workshop_registrations").insert({ user_id: user.id, workshop_id: wid });
      const wTitle = workshops.find((w) => w.id === wid)?.title || "ورشة";
      await supabase.from("activities").insert({ user_id: user.id, type: "workshop_register", title: `تسجيلك في ${wTitle}` });
      setRegistered(new Set([...registered, wid]));
    }
    setBusy(null);
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">الورش</h1>
        <p className="mt-2 text-sm text-muted-foreground">سجّل في الورش المتاحة لتطوير مهاراتك.</p>

        {workshops.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <GraduationCap className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد ورش متاحة حالياً</p>
            <p className="mt-2 text-xs text-muted-foreground">ستُعلَن الورش القادمة قريباً.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {workshops.map((w) => {
              const isReg = registered.has(w.id);
              return (
                <article key={w.id} className="rounded-3xl border bg-card p-6 shadow-card transition hover:-translate-y-1">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl brand-gradient text-brand-foreground">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-extrabold leading-snug">{w.title}</h2>
                  {w.description && <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{w.description}</p>}
                  <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    {w.instructor && <p className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {w.instructor}</p>}
                    {w.duration && <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {w.duration}</p>}
                    {w.starts_at && <p className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {fmt(w.starts_at)}</p>}
                    {w.location && <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {w.location}</p>}
                    {w.level && <p>المستوى: {w.level}</p>}
                  </div>
                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      onClick={() => toggleReg(w.id)}
                      disabled={busy === w.id || !user}
                      className={`inline-flex w-full items-center justify-center gap-1 rounded-full px-4 py-2 text-xs font-bold transition disabled:opacity-60 ${
                        isReg ? "bg-emerald-100 text-emerald-700" : "brand-gradient text-brand-foreground"
                      }`}
                    >
                      {busy === w.id ? "جارٍ…" : isReg ? (<><CheckCircle2 className="h-3.5 w-3.5" /> مسجل — إلغاء</>) : "تسجيل في الورشة"}
                    </button>
                    <Link to="/attendance-session" search={{ workshopId: w.id, itemType: "workshop" }} className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground">
                      <QrCode className="h-3.5 w-3.5" /> بدء جلسة الحضور
                    </Link>
                    <Link to="/attendance-history" search={{ workshopId: w.id, itemType: "workshop" }} className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground">
                      <ClipboardList className="h-3.5 w-3.5" /> سجل الحضور
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </PageShell>
  );
}
