import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { DashCard, EmptyHint } from "@/components/site/DashCard";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ensureMembershipCode } from "@/lib/membership";
import { CheckCircle2, Eye, ShieldCheck, Sparkles, Users, XCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/membership-requests")({
  head: () => ({
    meta: [
      { title: "طلبات العضوية | رابطة رواد BME" },
      { name: "description", content: "إدارة طلبات العضوية والقبول أو الرفض مباشرةً من قاعدة البيانات." },
    ],
  }),
  component: MembershipRequestsPage,
});

type MembershipApplication = {
  id: string;
  userId: string;
  fullName: string;
  university: string;
  stage: string;
  personalInfo: string;
  submittedAt: string;
  membershipType: "student" | "core";
  avatarUrl: string | null;
  email: string;
  phone: string;
  bio: string;
  status: string;
};

type MembershipType = "student" | "core";

function membershipTypeLabel(value: MembershipType) {
  return value === "student" ? "العضوية الطلابية" : "العضوية الأساسية";
}

function membershipTypeBadgeClass(value: MembershipType) {
  return value === "student"
    ? "bg-[color:var(--brand-soft)] text-brand"
    : "bg-[color:var(--accent)] text-[color:var(--accent-foreground)]";
}

function MembershipRequestsPage() {
  const { role } = useAuth();
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<MembershipApplication | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const canManageMemberships = role === "leader" || role === "admin";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("membership_applications")
        .select("id,user_id,type,full_name,university,stage,email,phone,reason,created_at,status")
        .in("status", ["pending", "submitted"])
        .order("created_at", { ascending: false });
      if (cancelled || error) return;
      const rows = data ?? [];
      const userIds = rows.map((row) => row.user_id).filter(Boolean);
      let avatarMap = new Map<string, string | null>();
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase.from("profiles").select("id,avatar_url").in("id", userIds);
        avatarMap = new Map((profilesData ?? []).map((profile: any) => [profile.id, profile.avatar_url]));
      }
      const mapped = rows.map((row: any) => ({
        id: row.id,
        userId: row.user_id,
        fullName: row.full_name,
        university: row.university,
        stage: row.stage,
        personalInfo: row.reason ?? "—",
        submittedAt: row.created_at,
        membershipType: row.type === "core" ? "core" : "student",
        avatarUrl: avatarMap.get(row.user_id) ?? null,
        email: row.email,
        phone: row.phone,
        bio: row.reason ?? "—",
        status: row.status,
      }));
      if (!cancelled) setApplications(mapped);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const studentApplications = useMemo(
    () => applications.filter((item) => item.membershipType === "student"),
    [applications],
  );

  const coreApplications = useMemo(
    () => applications.filter((item) => item.membershipType === "core"),
    [applications],
  );

  const refreshApplications = async () => {
    const { data, error } = await supabase
      .from("membership_applications")
      .select("id,user_id,type,full_name,university,stage,email,phone,reason,created_at,status")
      .in("status", ["pending", "submitted"])
      .order("created_at", { ascending: false });
    if (error) return;
    const rows = data ?? [];
    const userIds = rows.map((row) => row.user_id).filter(Boolean);
    let avatarMap = new Map<string, string | null>();
    if (userIds.length > 0) {
      const { data: profilesData } = await supabase.from("profiles").select("id,avatar_url").in("id", userIds);
      avatarMap = new Map((profilesData ?? []).map((profile: any) => [profile.id, profile.avatar_url]));
    }
    setApplications(rows.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      fullName: row.full_name,
      university: row.university,
      stage: row.stage,
      personalInfo: row.reason ?? "—",
      submittedAt: row.created_at,
      membershipType: row.type === "core" ? "core" : "student",
      avatarUrl: avatarMap.get(row.user_id) ?? null,
      email: row.email,
      phone: row.phone,
      bio: row.reason ?? "—",
      status: row.status,
    })));
  };

  const handleAccept = async (applicationId: string, userId: string) => {
    const { error } = await supabase.from("membership_applications").update({ status: "accepted" }).eq("id", applicationId);
    if (error) {
      setNotice({ type: "error", message: "لم يتم العثور على الطلب المطلوب." });
      return;
    }
    await ensureMembershipCode(userId);
    await refreshApplications();
    setNotice({ type: "success", message: "تم قبول العضوية بنجاح." });
  };

  const handleReject = async (applicationId: string) => {
    await supabase.from("membership_applications").update({ status: "rejected" }).eq("id", applicationId);
    await refreshApplications();
    setNotice({ type: "success", message: "تم رفض الطلب." });
  };

  if (!canManageMemberships) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <DashCard title="طلبات العضوية" icon={Users}>
            <div className="space-y-4 text-right">
              <p className="text-sm leading-relaxed text-muted-foreground">
                لا توجد صلاحية لإدارة الطلبات في هذا الحساب حالياً.
              </p>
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
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5" />
                نظام إدارة العضويات
              </span>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">طلبات العضوية</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">
                مراجعة الطلبات الحالية ومتابعة القبول أو الرفض مباشرةً من قاعدة البيانات.
              </p>
            </div>
            <div className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
              الصلاحية مفعلة
            </div>
          </div>
        </div>

        {notice ? (
          <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm font-semibold ${notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>
            {notice.message}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <ApplicationSection
            title="العضوية الطلابية"
            applications={studentApplications}
            onViewDetails={setSelectedApplication}
            onAccept={handleAccept}
            onReject={handleReject}
          />
          <ApplicationSection
            title="العضوية الأساسية"
            applications={coreApplications}
            onViewDetails={setSelectedApplication}
            onAccept={handleAccept}
            onReject={handleReject}
          />
        </div>
      </div>

      {selectedApplication ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-2xl rounded-3xl border bg-background p-6 shadow-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-brand">تفاصيل الطلب</p>
                <h2 className="mt-1 text-xl font-extrabold">{selectedApplication.fullName}</h2>
              </div>
              <button onClick={() => setSelectedApplication(null)} className="rounded-full border border-border p-2 text-muted-foreground transition hover:text-brand">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
              <img src={selectedApplication.avatarUrl ?? ""} alt={selectedApplication.fullName} className="h-24 w-24 rounded-2xl object-cover" />
              <div className="space-y-3 text-sm text-muted-foreground">
                <p><span className="font-semibold text-foreground">الجامعة:</span> {selectedApplication.university}</p>
                <p><span className="font-semibold text-foreground">المرحلة:</span> {selectedApplication.stage}</p>
                <p><span className="font-semibold text-foreground">البريد الإلكتروني:</span> {selectedApplication.email}</p>
                <p><span className="font-semibold text-foreground">الهاتف:</span> {selectedApplication.phone}</p>
                <p><span className="font-semibold text-foreground">النوع:</span> {membershipTypeLabel(selectedApplication.membershipType)}</p>
                <p><span className="font-semibold text-foreground">المعلومات الشخصية:</span> {selectedApplication.personalInfo}</p>
                <p><span className="font-semibold text-foreground">السيرة:</span> {selectedApplication.bio}</p>
                <p><span className="font-semibold text-foreground">تاريخ التقديم:</span> {new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(selectedApplication.submittedAt))}</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}

function ApplicationSection({
  title,
  applications,
  onViewDetails,
  onAccept,
  onReject,
}: {
  title: string;
  applications: MembershipApplication[];
  onViewDetails: (application: MembershipApplication) => void;
  onAccept: (applicationId: string, userId: string) => void;
  onReject: (applicationId: string) => void;
}) {
  return (
    <DashCard title={title} icon={Users}>
      <div className="space-y-3">
        {applications.length === 0 ? (
          <EmptyHint>لا توجد طلبات حالياً في هذا القسم.</EmptyHint>
        ) : (
          applications.map((application) => (
            <div key={application.id} className="rounded-2xl border bg-background/70 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <img src={application.avatarUrl ?? ""} alt={application.fullName} className="h-12 w-12 rounded-full object-cover" />
                  <div>
                    <h3 className="text-sm font-extrabold">{application.fullName}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{application.university}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{application.stage}</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${membershipTypeBadgeClass(application.membershipType)}`}>
                  {membershipTypeLabel(application.membershipType)}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{application.personalInfo}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-full bg-muted px-2.5 py-1">{new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(application.submittedAt))}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => onViewDetails(application)} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand">
                  <Eye className="h-3.5 w-3.5" />
                  عرض التفاصيل
                </button>
                <button onClick={() => onAccept(application.id, application.userId)} className="inline-flex items-center gap-2 rounded-full brand-gradient px-3 py-2 text-xs font-semibold text-brand-foreground shadow-soft transition hover:opacity-95">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  قبول
                </button>
                <button onClick={() => onReject(application.id)} className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100">
                  <XCircle className="h-3.5 w-3.5" />
                  رفض
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </DashCard>
  );
}
