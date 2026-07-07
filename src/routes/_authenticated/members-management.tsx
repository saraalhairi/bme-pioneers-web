import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { DashCard, EmptyHint } from "@/components/site/DashCard";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { buildMembershipCode } from "@/lib/membership";
import QRCode from "qrcode";
import { Eye, Search, ShieldCheck, Sparkles, Users, XCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/members-management")({
  head: () => ({
    meta: [
      { title: "إدارة الأعضاء | رابطة رواد BME" },
      { name: "description", content: "إدارة الأعضاء المعتمدين والطلاب من قاعدة البيانات الفعلية." },
    ],
  }),
  component: MembersManagementPage,
});

type MemberTab = "students" | "student-members" | "core-members";

type MembershipRecord = {
  id: string;
  userId: string;
  fullName: string;
  university: string;
  stage: string;
  personalInfo: string;
  joinedAt: string;
  membershipType: "student" | "core";
  avatarUrl: string | null;
  memberId: string;
  qrValue: string;
  email: string;
  phone: string;
  bio: string;
  status: string;
};

function membershipTypeBadgeClass(value: MembershipRecord["membershipType"]) {
  return value === "student"
    ? "bg-[color:var(--brand-soft)] text-brand"
    : "bg-[color:var(--accent)] text-[color:var(--accent-foreground)]";
}

function membershipTypeLabel(value: MembershipRecord["membershipType"]) {
  return value === "student" ? "العضوية الطلابية" : "العضوية الأساسية";
}

function MembersManagementPage() {
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState<MemberTab>("students");
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState<MembershipRecord[]>([]);
  const [selectedMember, setSelectedMember] = useState<MembershipRecord | null>(null);
  const [qrCodeUrls, setQrCodeUrls] = useState<Record<string, string>>({});

  const canManageMemberships = role === "leader" || role === "admin";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("membership_applications")
        .select("id,user_id,type,full_name,university,stage,reason,email,phone,status,created_at")
        .in("status", ["pending", "accepted"])
        .order("created_at", { ascending: false });
      if (cancelled || error) return;
      const rows = (data ?? []) as any[];
      const userIds = rows.map((row) => row.user_id).filter(Boolean);
      let avatarMap = new Map<string, string | null>();
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase.from("profiles").select("id,avatar_url").in("id", userIds);
        avatarMap = new Map((profilesData ?? []).map((profile: any) => [profile.id, profile.avatar_url]));
      }
      const mapped = rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        fullName: row.full_name,
        university: row.university,
        stage: row.stage,
        personalInfo: row.reason ?? "—",
        joinedAt: row.created_at,
        membershipType: row.type === "core" ? "core" : "student",
        avatarUrl: avatarMap.get(row.user_id) ?? null,
        memberId: row.status === "accepted" ? buildMembershipCode(row.user_id) : "—",
        qrValue: row.status === "accepted" ? buildMembershipCode(row.user_id) : "",
        email: row.email,
        phone: row.phone,
        bio: row.reason ?? "—",
        status: row.status,
      }));
      if (!cancelled) setRecords(mapped);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const nextQrCodes: Record<string, string> = {};
      for (const member of records.filter((item) => item.status === "accepted")) {
        try {
          const qrUrl = await QRCode.toDataURL(member.qrValue, { width: 140, margin: 1, color: { dark: "#0f766e", light: "#ffffff" } });
          if (!cancelled && qrUrl) {
            nextQrCodes[member.id] = qrUrl;
          }
        } catch {
          // ignore QR generation failures
        }
      }
      if (!cancelled) {
        setQrCodeUrls(nextQrCodes);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [records]);

  const pendingStudents = useMemo(() => records.filter((item) => item.status !== "accepted" && item.membershipType === "student"), [records]);
  const studentMembers = useMemo(() => records.filter((item) => item.status === "accepted" && item.membershipType === "student"), [records]);
  const coreMembers = useMemo(() => records.filter((item) => item.status === "accepted" && item.membershipType === "core"), [records]);

  const activeList = useMemo(() => {
    const source = activeTab === "students"
      ? pendingStudents
      : activeTab === "student-members"
        ? studentMembers
        : coreMembers;

    const query = search.trim();
    if (!query) return source;

    return source.filter((item) => `${item.fullName} ${item.university} ${item.stage}`.toLowerCase().includes(query.toLowerCase()));
  }, [activeTab, coreMembers, pendingStudents, search, studentMembers]);

  if (!canManageMemberships) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <DashCard title="إدارة الأعضاء" icon={Users}>
            <div className="space-y-4 text-right">
              <p className="text-sm leading-relaxed text-muted-foreground">
                لا توجد صلاحية لعرض هذه الصفحة في هذا الحساب حالياً.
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
                إدارة الأعضاء
              </span>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">إدارة الأعضاء</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">
                متابعة الأعضاء المعتمدين والطلاب في الأقسام المناسبة مع البحث السريع وعرض التفاصيل.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border bg-card p-4 shadow-card">
          <div className="flex flex-wrap items-center gap-2 rounded-full border bg-background/70 p-1">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeTab === tab.value ? "bg-brand text-brand-foreground shadow-soft" : "text-muted-foreground hover:text-brand"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="بحث"
                className="h-11 w-full rounded-full border border-border bg-background px-10 text-sm outline-none ring-0"
              />
            </div>
            <p className="text-sm text-muted-foreground">{activeList.length} عنصر</p>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {activeList.length === 0 ? (
              <div className="lg:col-span-2">
                <EmptyHint>لا توجد عناصر لعرضها في هذا القسم.</EmptyHint>
              </div>
            ) : (
              activeList.map((item) => {
                const isMember = item.status === "accepted";
                const qrCodeValue = isMember ? qrCodeUrls[item.id] : undefined;

                return (
                  <div key={item.id} className="rounded-2xl border bg-background/70 p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <img src={item.avatarUrl ?? ""} alt={item.fullName} className="h-12 w-12 rounded-full object-cover" />
                        <div>
                          <h3 className="text-sm font-extrabold">{item.fullName}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{item.university}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{item.stage}</p>
                        </div>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${membershipTypeBadgeClass(item.membershipType)}`}>
                        {membershipTypeLabel(item.membershipType)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                      <div className="rounded-2xl border border-dashed bg-background/80 p-3">
                        <p className="text-[11px] font-semibold text-foreground">معرّف العضو</p>
                        <p className="mt-1 font-bold text-brand">{item.memberId}</p>
                      </div>
                      <div className="rounded-2xl border border-dashed bg-background/80 p-3">
                        <p className="text-[11px] font-semibold text-foreground">رمز QR</p>
                        {qrCodeValue ? (
                          <img src={qrCodeValue} alt={`QR ${item.fullName}`} className="mt-2 h-12 w-12 rounded-lg object-cover" />
                        ) : (
                          <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-xl border border-dashed text-[10px] font-bold text-brand">
                            QR
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          if (isMember) {
                            setSelectedMember(item);
                          }
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        عرض التفاصيل
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {selectedMember ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-2xl rounded-3xl border bg-background p-6 shadow-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-brand">تفاصيل العضو</p>
                <h2 className="mt-1 text-xl font-extrabold">{selectedMember.fullName}</h2>
              </div>
              <button onClick={() => setSelectedMember(null)} className="rounded-full border border-border p-2 text-muted-foreground transition hover:text-brand">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
              <img src={selectedMember.avatarUrl ?? ""} alt={selectedMember.fullName} className="h-24 w-24 rounded-2xl object-cover" />
              <div className="space-y-3 text-sm text-muted-foreground">
                <p><span className="font-semibold text-foreground">معرّف العضو:</span> {selectedMember.memberId}</p>
                <p><span className="font-semibold text-foreground">الجامعة:</span> {selectedMember.university}</p>
                <p><span className="font-semibold text-foreground">المرحلة:</span> {selectedMember.stage}</p>
                <p><span className="font-semibold text-foreground">البريد:</span> {selectedMember.email}</p>
                <p><span className="font-semibold text-foreground">الهاتف:</span> {selectedMember.phone}</p>
                <p><span className="font-semibold text-foreground">المعلومات الشخصية:</span> {selectedMember.personalInfo}</p>
                <p><span className="font-semibold text-foreground">السيرة:</span> {selectedMember.bio}</p>
                <p><span className="font-semibold text-foreground">تاريخ الإضافة:</span> {new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(selectedMember.joinedAt))}</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}

const tabs: { value: MemberTab; label: string }[] = [
  { value: "students", label: "الطلاب" },
  { value: "student-members", label: "الأعضاء الطلابيون" },
  { value: "core-members", label: "الأعضاء الأساسيون" },
];
