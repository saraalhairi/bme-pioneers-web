import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { DashCard, EmptyHint } from "@/components/site/DashCard";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workshop-participants")({
  head: () => ({
    meta: [
      { title: "المشاركون | رابطة رواد BME" },
      { name: "description", content: "عرض المشاركين في الورش من قاعدة البيانات الفعلية." },
    ],
  }),
  component: WorkshopParticipantsPage,
});

type WorkshopItem = { id: string; title: string };
type WorkshopParticipant = { id: string; studentName: string; memberId: string; membershipType: string; avatarUrl: string | null };

function WorkshopParticipantsPage() {
  const { role } = useAuth();
  const [workshops, setWorkshops] = useState<WorkshopItem[]>([]);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string>("");
  const [participants, setParticipants] = useState<WorkshopParticipant[]>([]);

  const canManage = role === "leader" || role === "admin";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from("workshops").select("id,title").order("starts_at", { ascending: true });
      if (!cancelled) {
        const list = (data ?? []) as WorkshopItem[];
        setWorkshops(list);
        if (list[0]) setSelectedWorkshopId(list[0].id);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedWorkshopId) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("workshop_registrations")
        .select("id, user_id, workshops(title)")
        .eq("workshop_id", selectedWorkshopId);
      if (!cancelled) {
        const rows = data ?? [];
        const userIds = rows.map((row: any) => row.user_id).filter(Boolean);
        let profilesMap = new Map<string, { full_name: string | null; avatar_url: string | null }>();
        if (userIds.length > 0) {
          const { data: profilesData } = await supabase.from("profiles").select("id,full_name,avatar_url").in("id", userIds);
          profilesMap = new Map((profilesData ?? []).map((profile: any) => [profile.id, profile]));
        }
        setParticipants(rows.map((row: any) => ({
          id: row.id,
          studentName: profilesMap.get(row.user_id)?.full_name || "—",
          memberId: row.user_id,
          membershipType: "عضو",
          avatarUrl: profilesMap.get(row.user_id)?.avatar_url ?? null,
        })));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedWorkshopId]);

  const selectedWorkshop = useMemo(() => workshops.find((item) => item.id === selectedWorkshopId) ?? null, [selectedWorkshopId, workshops]);

  if (!canManage) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <DashCard title="المشاركون" icon={Users}>
            <div className="space-y-4 text-right">
              <p className="text-sm leading-relaxed text-muted-foreground">لا توجد صلاحية للوصول إلى هذه الصفحة.</p>
              <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-brand-foreground shadow-soft">
                <Sparkles className="h-4 w-4" />
                العودة إلى لوحة التحكم
              </Link>
            </div>
          </DashCard>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl brand-gradient p-6 text-brand-foreground shadow-soft sm:p-8">
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
              <Users className="h-3.5 w-3.5" />
              إدارة المشاركين
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">المشاركون</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">
              عرض قائمة المشاركين في كل ورشة بناءً على سجلات التسجيل الفعلية.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border bg-card p-4 shadow-card">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {workshops.map((workshop) => (
              <button
                key={workshop.id}
                onClick={() => setSelectedWorkshopId(workshop.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${selectedWorkshopId === workshop.id ? "bg-brand text-brand-foreground shadow-soft" : "border border-border bg-background text-muted-foreground"}`}
              >
                {workshop.title}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border bg-background/70 p-4">
            <h2 className="text-base font-extrabold">{selectedWorkshop?.title || "اختيار ورشة"}</h2>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {participants.length === 0 ? (
                <div className="lg:col-span-2">
                  <EmptyHint>لا توجد مشاركين حالياً في هذه الورشة.</EmptyHint>
                </div>
              ) : (
                participants.map((participant) => (
                  <div key={participant.id} className="rounded-2xl border bg-background p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      {participant.avatarUrl ? <img src={participant.avatarUrl} alt={participant.studentName} className="h-12 w-12 rounded-full object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">ST</div>}
                      <div>
                        <h3 className="text-sm font-extrabold">{participant.studentName}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{participant.membershipType}</p>
                        <p className="mt-1 text-xs text-brand">{participant.memberId}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
