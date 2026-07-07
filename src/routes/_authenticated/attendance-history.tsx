import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, CalendarDays, Sparkles, Clock3 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/attendance-history")({
  validateSearch: (search: Record<string, unknown>) => ({
    workshopId: typeof search.workshopId === "string" ? search.workshopId : undefined,
    itemType: search.itemType === "event" ? "event" : "workshop",
  }),
  head: () => ({ meta: [{ title: "سجل الحضور | رابطة رواد BME" }] }),
  component: AttendanceHistoryPage,
});

type AttendanceRecord = {
  id: string;
  memberName: string;
  membershipType: string;
  memberAvatarUrl: string | null;
  attendedAt: string;
};

type WorkshopItem = { id: string; title: string; starts_at: string | null };

type EventItem = { id: string; title: string; starts_at: string | null };

function AttendanceHistoryPage() {
  const { role } = useAuth();
  const { workshopId, itemType } = Route.useSearch();
  const [item, setItem] = useState<WorkshopItem | EventItem | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const canManage = role === "leader" || role === "admin";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const targetId = workshopId;
      if (!targetId) return;
      const table = itemType === "event" ? "events" : "workshops";
      const { data: itemData } = await supabase.from(table).select("id,title,starts_at").eq("id", targetId).maybeSingle();
      if (!cancelled && itemData) {
        setItem(itemData as WorkshopItem | EventItem);
      }
      const { data: attendanceData } = await supabase
        .from("workshop_attendance")
        .select("id, attended_at, profiles(full_name, avatar_url), workshops(title)")
        .eq("workshop_id", targetId)
        .order("attended_at", { ascending: false });
      if (!cancelled) {
        setRecords((attendanceData ?? []).map((row: any) => ({
          id: row.id,
          memberName: row.profiles?.full_name || "—",
          membershipType: "عضو",
          memberAvatarUrl: row.profiles?.avatar_url ?? null,
          attendedAt: row.attended_at,
        })));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [workshopId, itemType]);

  const sortedRecords = useMemo(() => [...records].sort((a, b) => new Date(b.attendedAt).getTime() - new Date(a.attendedAt).getTime()), [records]);

  if (!canManage) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border bg-card p-8 text-right shadow-card">
            <h1 className="text-2xl font-extrabold">سجل الحضور</h1>
            <p className="mt-2 text-sm text-muted-foreground">لا توجد صلاحية للوصول إلى هذه الصفحة.</p>
            <Link to="/dashboard" className="mt-4 inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-brand-foreground shadow-soft">
              <Sparkles className="h-4 w-4" />
              العودة إلى لوحة التحكم
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/attendance-session" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى جلسة الحضور
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">سجل الحضور</h1>
        <p className="mt-2 text-sm text-muted-foreground">عرض جميع الأعضاء الذين سجلوا حضورهم في هذه الورشة.</p>

        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl brand-gradient text-brand-foreground">
              <CalendarDays className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold">{item?.title || "الورشة"}</h2>
              <p className="text-sm text-muted-foreground">{item?.starts_at ? new Date(item.starts_at).toLocaleDateString("ar") : "—"}</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {sortedRecords.length === 0 ? (
              <div className="rounded-2xl border border-dashed bg-background/70 p-5 text-sm text-muted-foreground">لا يوجد سجل حضور بعد.</div>
            ) : (
              sortedRecords.map((record) => (
                <div key={record.id} className="rounded-2xl border bg-background/70 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      {record.memberAvatarUrl ? <img src={record.memberAvatarUrl} alt={record.memberName} className="h-12 w-12 rounded-full object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">م</div>}
                      <div>
                        <h3 className="text-sm font-extrabold">{record.memberName}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{record.membershipType}</p>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {new Date(record.attendedAt).toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" })}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
