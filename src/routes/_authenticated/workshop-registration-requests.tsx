import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { DashCard, EmptyHint } from "@/components/site/DashCard";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2, Sparkles, Users, XCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workshop-registration-requests")({
  head: () => ({
    meta: [
      { title: "طلبات حضور الورش | رابطة رواد BME" },
      { name: "description", content: "إدارة طلبات حضور الورش من قاعدة البيانات الفعلية." },
    ],
  }),
  component: WorkshopRegistrationRequestsPage,
});

type WorkshopRegistrationRequest = {
  id: string;
  workshopId: string;
  workshopTitle: string;
  studentName: string;
  membershipType: string;
  studentAvatarUrl: string | null;
  requestedAt: string;
};

function WorkshopRegistrationRequestsPage() {
  const { role } = useAuth();
  const [requests, setRequests] = useState<WorkshopRegistrationRequest[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const canManage = role === "leader" || role === "admin";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from("workshop_registrations").select("id, workshop_id, user_id, created_at, workshops(title)");
      if (!cancelled) {
        const rows = data ?? [];
        const userIds = rows.map((row: any) => row.user_id).filter(Boolean);
        let profilesMap = new Map<string, { full_name: string | null; avatar_url: string | null }>();
        if (userIds.length > 0) {
          const { data: profilesData } = await supabase.from("profiles").select("id,full_name,avatar_url").in("id", userIds);
          profilesMap = new Map((profilesData ?? []).map((profile: any) => [profile.id, profile]));
        }
        setRequests(rows.map((row: any) => ({
          id: row.id,
          workshopId: row.workshop_id,
          workshopTitle: row.workshops?.title || "—",
          studentName: profilesMap.get(row.user_id)?.full_name || "—",
          membershipType: "عضو",
          studentAvatarUrl: profilesMap.get(row.user_id)?.avatar_url ?? null,
          requestedAt: row.created_at,
        })));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const refreshRequests = async () => {
    const { data } = await supabase.from("workshop_registrations").select("id, workshop_id, user_id, created_at, workshops(title)");
    const rows = data ?? [];
    const userIds = rows.map((row: any) => row.user_id).filter(Boolean);
    let profilesMap = new Map<string, { full_name: string | null; avatar_url: string | null }>();
    if (userIds.length > 0) {
      const { data: profilesData } = await supabase.from("profiles").select("id,full_name,avatar_url").in("id", userIds);
      profilesMap = new Map((profilesData ?? []).map((profile: any) => [profile.id, profile]));
    }
    setRequests(rows.map((row: any) => ({
      id: row.id,
      workshopId: row.workshop_id,
      workshopTitle: row.workshops?.title || "—",
      studentName: profilesMap.get(row.user_id)?.full_name || "—",
      membershipType: "عضو",
      studentAvatarUrl: profilesMap.get(row.user_id)?.avatar_url ?? null,
      requestedAt: row.created_at,
    })));
  };

  const handleApprove = async (requestId: string) => {
    await supabase.from("workshop_registrations").delete().eq("id", requestId);
    await refreshRequests();
    setNotice("تم قبول الطلب بنجاح.");
  };

  const handleCancel = async (requestId: string) => {
    await supabase.from("workshop_registrations").delete().eq("id", requestId);
    await refreshRequests();
    setNotice("تم إلغاء الطلب.");
  };

  if (!canManage) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <DashCard title="طلبات حضور الورش" icon={Users}>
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
              إدارة الطلبات
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">طلبات حضور الورش</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">
              مراجعة طلبات التسجيل للورش وإدارة القبول أو الإلغاء.
            </p>
          </div>
        </div>

        {notice ? <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</div> : null}

        <div className="mt-6 rounded-3xl border bg-card p-4 shadow-card">
          <div className="space-y-3">
            {requests.length === 0 ? (
              <EmptyHint>لا توجد طلبات حضور حالياً.</EmptyHint>
            ) : (
              requests.map((request) => (
                <div key={request.id} className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-3">
                      {request.studentAvatarUrl ? <img src={request.studentAvatarUrl} alt={request.studentName} className="h-12 w-12 rounded-full object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">ST</div>}
                      <div>
                        <h3 className="text-sm font-extrabold">{request.studentName}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{request.membershipType}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{request.workshopTitle}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{new Date(request.requestedAt).toLocaleDateString("ar")}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => { void handleApprove(request.id); }} className="inline-flex items-center gap-2 rounded-full brand-gradient px-3 py-2 text-xs font-semibold text-brand-foreground shadow-soft">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        قبول
                      </button>
                      <button onClick={() => { void handleCancel(request.id); }} className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                        <XCircle className="h-3.5 w-3.5" />
                        إلغاء
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
