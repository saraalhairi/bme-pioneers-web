import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth, type AppRole } from "@/hooks/useAuth";
import { PageShell } from "@/components/site/PageShell";
import { DashCard, EmptyHint } from "@/components/site/DashCard";
import { MembershipCard } from "@/components/site/MembershipCard";
import { StatCard } from "@/components/site/StatCard";
import { supabase } from "@/integrations/supabase/client";
import { ensureMembershipCode, buildMembershipCode } from "@/lib/membership";
import { getTitleForStars, getNextTitle } from "@/lib/titles";
import {
  CalendarDays,
  Megaphone,
  GraduationCap,
  Award,
  ChevronLeft,
  LogOut,
  Lock,
  UserCircle,
  Bell,
  ClipboardList,
  Sparkles,
  FolderLock,
  Star,
  Activity,
  Zap,
  FileText,
  Briefcase,
  Settings,
  Trophy,
  CheckCircle2,
  ShieldCheck,
  Users,
  CalendarRange,
  UserCheck,
  Camera,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم | رابطة رواد BME" },
      { name: "description", content: "لوحة المستخدم الشخصية في رابطة رواد الهندسة الطبية الحياتية." },
    ],
  }),
  component: DashboardPage,
});

type WorkshopRow = {
  id: string;
  title: string;
  starts_at: string | null;
  location: string | null;
  instructor: string | null;
  level: string | null;
  duration: string | null;
};

type EventRow = { id: string; title: string; starts_at: string | null; location: string | null };
type ActivityRow = { id: string; type: string; title: string; created_at: string };
type AnnouncementRow = { id: string; title: string; body: string | null; created_at: string };

function formatDate(d?: string | null) {
  if (!d) return "—";
  try {
    return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(d));
  } catch {
    return d;
  }
}

function DashboardPage() {
  const { user, role, profile, loading, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState<string | null>(null);
  const [registeredCount, setRegisteredCount] = useState(0);
  const [attendedCount, setAttendedCount] = useState(0);
  const [certsCount, setCertsCount] = useState(0);
  const [quizDoneCount, setQuizDoneCount] = useState(0);
  const [quizAssignedCount, setQuizAssignedCount] = useState(0);
  const [upcomingWorkshops, setUpcomingWorkshops] = useState<WorkshopRow[]>([]);
  const [attendedWorkshops, setAttendedWorkshops] = useState<WorkshopRow[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<EventRow[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      // Ensure membership code for student/core
      if (role === "student" || role === "core" || role === "leader") {
        try {
          const c = await ensureMembershipCode(user.id);
          if (!cancelled) setCode(c);
        } catch {
          if (!cancelled) setCode(buildMembershipCode(user.id));
        }
      }

      const [regs, atts, certs, qDone, qAss, ws, evs, acts, ann] = await Promise.all([
        supabase.from("workshop_registrations").select("workshop_id").eq("user_id", user.id),
        supabase.from("workshop_attendance").select("workshop_id, attended_at, workshops(id,title,starts_at,location,instructor,level,duration)").eq("user_id", user.id).order("attended_at", { ascending: false }).limit(5),
        supabase.from("certificates").select("id").eq("user_id", user.id),
        supabase.from("quiz_attempts").select("id").eq("user_id", user.id),
        supabase.from("quiz_assignments").select("id").eq("user_id", user.id),
        supabase.from("workshops").select("id,title,starts_at,location,instructor,level,duration").order("starts_at", { ascending: true }).limit(4),
        supabase.from("events").select("id,title,starts_at,location").order("starts_at", { ascending: true }).limit(4),
        supabase.from("activities").select("id,type,title,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
        supabase.from("notifications").select("id,title,body,created_at").is("user_id", null).order("created_at", { ascending: false }).limit(4),
      ]);
      if (cancelled) return;
      setRegisteredCount(regs.data?.length ?? 0);
      setAttendedCount(atts.data?.length ?? 0);
      setCertsCount(certs.data?.length ?? 0);
      setQuizDoneCount(qDone.data?.length ?? 0);
      setQuizAssignedCount(qAss.data?.length ?? 0);
      setAttendedWorkshops((atts.data ?? []).map((a: any) => a.workshops).filter(Boolean));
      setUpcomingWorkshops((ws.data ?? []) as WorkshopRow[]);
      setUpcomingEvents((evs.data ?? []) as EventRow[]);
      setRecentActivity((acts.data ?? []) as ActivityRow[]);
      setAnnouncements((ann.data ?? []) as AnnouncementRow[]);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, role]);

  const stars = profile?.stars ?? 0;
  const currentTitle = useMemo(() => getTitleForStars(stars), [stars]);
  const nextTitle = useMemo(() => getNextTitle(stars), [stars]);
  const attendanceRate = registeredCount > 0 ? Math.round((attendedCount / registeredCount) * 100) : 0;

  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">
          جارٍ تحميل لوحة التحكم…
        </div>
      </PageShell>
    );
  }

  const displayName = profile?.full_name || user?.email || "عضو رواد BME";
  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  const isMember = role === "student" || role === "core" || role === "leader";
  const isCoreLike = role === "core" || role === "leader";

  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 lg:px-8">
        {/* Welcome banner */}
        <div className="relative overflow-hidden rounded-3xl brand-gradient p-6 text-brand-foreground shadow-soft sm:p-8">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 80%, white 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }}
          />
          <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                {roleLabel(role)}
              </span>
              <h1 className="mt-3 truncate text-2xl font-extrabold sm:text-3xl">
                أهلاً بك، {displayName}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">
                {welcomeMessage(role)}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25"
            >
              <LogOut className="h-4 w-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>

        {/* Stat cards row */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="الورش المسجلة" value={registeredCount} icon={GraduationCap} accent="brand" />
          <StatCard label="الورش المحضورة" value={attendedCount} hint={`نسبة الحضور ${attendanceRate}%`} icon={CheckCircle2} accent="emerald" />
          {isMember ? (
            <>
              <StatCard label="عدد النجوم" value={stars} hint={currentTitle.name} icon={Star} accent="amber" />
              <StatCard label="الشهادات" value={certsCount} icon={Award} accent="indigo" />
            </>
          ) : (
            <>
              <StatCard label="الفعاليات القادمة" value={upcomingEvents.length} icon={CalendarDays} accent="amber" />
              <StatCard label="الإشعارات" value={announcements.length} icon={Bell} accent="indigo" />
            </>
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Main column */}
          <div className="space-y-6 lg:col-span-2">
            {isMember && (
              <MembershipCard
                tier={isCoreLike ? "أساسية" : "طلابية"}
                name={displayName}
                memberId={code || buildMembershipCode(user?.id || "")}
                university={profile?.university}
                stage={profile?.stage}
                status="سارية"
              />
            )}

            {/* Title progress — members only */}
            {isMember && (
              <DashCard title="مستوى التقدم واللقب" icon={Trophy}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">لقبك الحالي</p>
                    <p className="mt-1 text-lg font-extrabold">{currentTitle.name}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {stars} نجمة
                    </p>
                  </div>
                  {nextTitle ? (
                    <div className="text-left">
                      <p className="text-[11px] text-muted-foreground">اللقب التالي</p>
                      <p className="text-sm font-bold">{nextTitle.name}</p>
                      <p className="text-[11px] text-muted-foreground">عند {nextTitle.min} نجوم</p>
                    </div>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">أعلى لقب</span>
                  )}
                </div>
                {nextTitle ? (
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full brand-gradient"
                      style={{ width: `${Math.min(100, (stars / nextTitle.min) * 100)}%` }}
                    />
                  </div>
                ) : null}

                <div className="mt-5 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                  <MiniStat label="نسبة الحضور" value={`${attendanceRate}%`} />
                  <MiniStat label="النجوم" value={stars} />
                  <MiniStat label="الشهادات" value={certsCount} />
                  <MiniStat label="الاختبارات" value={`${quizDoneCount}/${quizAssignedCount || quizDoneCount}`} />
                </div>
              </DashCard>
            )}

            {/* Announcements */}
            <DashCard
              title="آخر الأخبار والإعلانات"
              icon={Megaphone}
              action={
                <Link to="/notifications" className="text-xs font-semibold text-brand hover:underline">
                  عرض الكل
                </Link>
              }
            >
              {announcements.length === 0 ? (
                <EmptyHint>لا توجد إعلانات حالياً.</EmptyHint>
              ) : (
                <ul className="divide-y divide-border">
                  {announcements.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <span className="truncate font-semibold">{a.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{formatDate(a.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </DashCard>

            {/* Upcoming workshops (registered) — members; for plain users we show the public catalog excerpt */}
            <DashCard
              title={isMember ? "الورش القادمة المسجل بها" : "الورش القادمة"}
              icon={GraduationCap}
              action={
                <Link to="/workshops" className="text-xs font-semibold text-brand hover:underline">
                  عرض الكل
                </Link>
              }
            >
              {upcomingWorkshops.length === 0 ? (
                <EmptyHint>لا توجد ورش قادمة حالياً.</EmptyHint>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {upcomingWorkshops.slice(0, 4).map((w) => (
                    <div key={w.id} className="rounded-2xl border bg-background p-4">
                      <h4 className="text-sm font-bold leading-snug">{w.title}</h4>
                      <p className="mt-2 text-xs text-muted-foreground">{formatDate(w.starts_at)}</p>
                      {w.location ? <p className="text-xs text-muted-foreground">{w.location}</p> : null}
                      <p className="mt-1 text-[11px] text-muted-foreground">{w.instructor || "—"}</p>
                    </div>
                  ))}
                </div>
              )}
            </DashCard>

            {/* Attended workshops — members */}
            {isMember && (
              <DashCard
                title="الورش التي حضرتها"
                icon={CheckCircle2}
                action={
                  <Link to="/attendance" className="text-xs font-semibold text-brand hover:underline">
                    سجل الحضور
                  </Link>
                }
              >
                {attendedWorkshops.length === 0 ? (
                  <EmptyHint>لم تحضر أي ورشة بعد. حضورك يُسجَّل تلقائياً عند مسح كود QR.</EmptyHint>
                ) : (
                  <ul className="divide-y divide-border">
                    {attendedWorkshops.map((w) => (
                      <li key={w.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                        <span className="truncate font-semibold">{w.title}</span>
                        <span className="shrink-0 inline-flex items-center gap-1 text-xs text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" /> حضر
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </DashCard>
            )}

            {/* Upcoming events */}
            <DashCard
              title="الفعاليات القادمة"
              icon={CalendarDays}
              action={
                <Link to="/events" className="text-xs font-semibold text-brand hover:underline">
                  عرض الكل
                </Link>
              }
            >
              {upcomingEvents.length === 0 ? (
                <EmptyHint>لا توجد فعاليات قادمة.</EmptyHint>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {upcomingEvents.slice(0, 4).map((e) => (
                    <div key={e.id} className="rounded-2xl border bg-background p-4">
                      <h4 className="text-sm font-bold leading-snug">{e.title}</h4>
                      <p className="mt-2 text-xs text-muted-foreground">{formatDate(e.starts_at)}</p>
                      {e.location ? <p className="text-xs text-muted-foreground">{e.location}</p> : null}
                    </div>
                  ))}
                </div>
              )}
            </DashCard>

            {/* Core: my event participations + tasks */}
            {isCoreLike && (
              <div className="grid gap-6 sm:grid-cols-2">
                <DashCard
                  title="مشاركاتي في الفعاليات"
                  icon={Briefcase}
                  action={
                    <Link to="/team-events" className="text-xs font-semibold text-brand hover:underline">عرض</Link>
                  }
                >
                  <EmptyHint>ستظهر هنا فعالياتك ودورك في كل منها بعد إضافتها من قبل قائد الفريق.</EmptyHint>
                </DashCard>
                <DashCard
                  title="المهام القادمة"
                  icon={ClipboardList}
                  action={
                    <Link to="/team-tasks" className="text-xs font-semibold text-brand hover:underline">عرض</Link>
                  }
                >
                  <EmptyHint>لا توجد مهام مُسندة إليك حالياً.</EmptyHint>
                </DashCard>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile + avatar */}
            <DashCard
              title="ملفي الشخصي"
              icon={UserCircle}
              action={
                <Link to="/profile" className="text-xs font-semibold text-brand hover:underline">
                  تعديل
                </Link>
              }
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[color:var(--brand-soft)]">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="الصورة الشخصية" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-lg font-extrabold text-brand">{displayName.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">{displayName}</p>
                  {isMember ? (
                    <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${currentTitle.bg} ${currentTitle.color}`}>
                      <Star className="h-3 w-3" /> {currentTitle.name}
                    </span>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">{roleLabel(role)}</p>
                  )}
                </div>
              </div>
              <ul className="space-y-2 text-sm">
                <ProfileRow label="البريد" value={profile?.email || user?.email} />
                <ProfileRow label="الجامعة" value={profile?.university} />
                <ProfileRow label="المرحلة" value={profile?.stage} />
                <ProfileRow label="الهاتف" value={profile?.phone} />
                {isMember && (
                  <ProfileRow
                    label="تاريخ الانضمام"
                    value={profile?.joined_at ? formatDate(profile.joined_at) : undefined}
                  />
                )}
              </ul>
            </DashCard>

            {/* Quick actions */}
            <DashCard title="إجراءات سريعة" icon={Zap}>
              <div className="grid grid-cols-2 gap-2">
                <QuickLink to="/workshops" label="الورش" icon={GraduationCap} />
                <QuickLink to="/events" label="الفعاليات" icon={CalendarDays} />
                {isMember && <QuickLink to="/certificates" label="شهاداتي" icon={Award} />}
                {isMember && <QuickLink to="/files" label="ملفات الورش" icon={FileText} />}
                {isMember && <QuickLink to="/quizzes" label="اختباراتي" icon={ClipboardList} />}
                {(role === "leader" || role === "admin") && (
                  <QuickLink to="/membership-requests" label="طلبات العضوية" icon={ShieldCheck} />
                )}
                {(role === "leader" || role === "admin") && (
                  <QuickLink to="/members-management" label="إدارة الأعضاء" icon={Users} />
                )}
                {(role === "leader" || role === "admin") && (
                  <QuickLink to="/workshops-events-management" label="إدارة الورش والفعاليات" icon={CalendarRange} />
                )}
                {(role === "leader" || role === "admin") && (
                  <QuickLink to="/workshop-registration-requests" label="طلبات حضور الورش" icon={UserCheck} />
                )}
                {(role === "leader" || role === "admin") && (
                  <QuickLink to="/workshop-participants" label="المشاركون" icon={Users} />
                )}
                {(role === "leader" || role === "admin") && (
                  <QuickLink to="/attendance-session" label="إدارة الحضور" icon={Camera} />
                )}
                <QuickLink to="/notifications" label="الإشعارات" icon={Bell} />
                <QuickLink to="/profile" label="الملف" icon={UserCircle} />
                <QuickLink to="/settings" label="الإعدادات" icon={Settings} />
              </div>
            </DashCard>

            {/* Recent activity */}
            <DashCard title="آخر النشاطات" icon={Activity}>
              {recentActivity.length === 0 ? (
                <EmptyHint>لا توجد نشاطات حديثة. ستظهر هنا تلقائياً بعد تسجيلك في ورشة أو حضور فعالية.</EmptyHint>
              ) : (
                <ul className="space-y-3">
                  {recentActivity.map((a) => (
                    <li key={a.id} className="flex items-start gap-3 text-sm">
                      <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-brand" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{a.title}</p>
                        <p className="text-[11px] text-muted-foreground">{formatDate(a.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </DashCard>

            {/* Apply CTA — user only */}
            {role === "user" && (
              <DashCard title="التقديم على العضوية" icon={Sparkles}>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  انضم لإحدى العضويتين لتفتح كامل المزايا.
                </p>
                <div className="mt-4 space-y-2">
                  <Link
                    to="/membership/student"
                    className="flex items-center justify-between rounded-xl border bg-background px-4 py-3 text-sm font-semibold transition hover:border-brand hover:text-brand"
                  >
                    التقديم على العضوية الطلابية <ChevronLeft className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/membership/core"
                    className="flex items-center justify-between rounded-xl border bg-background px-4 py-3 text-sm font-semibold transition hover:border-brand hover:text-brand"
                  >
                    التقديم على العضوية الأساسية <ChevronLeft className="h-4 w-4" />
                  </Link>
                </div>
              </DashCard>
            )}

            {role === "user" && (
              <div className="rounded-2xl border border-dashed bg-card p-5 text-sm text-muted-foreground">
                <div className="mb-2 inline-flex items-center gap-2 font-semibold text-foreground">
                  <Lock className="h-4 w-4 text-brand" />
                  مزايا الأعضاء
                </div>
                <p>
                  البطاقة الرقمية، الشهادات، نظام النجوم، الاختبارات، وملفات الورش متاحة لأعضاء
                  العضوية الطلابية والأساسية فقط.
                </p>
              </div>
            )}

            {isCoreLike && (
              <DashCard title="الملفات الحصرية" icon={FolderLock} action={
                <Link to="/resources" className="text-xs font-semibold text-brand hover:underline">استعراض</Link>
              }>
                <EmptyHint>المواد الداخلية لأعضاء الفريق متاحة من صفحة الملفات الحصرية.</EmptyHint>
              </DashCard>
            )}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function roleLabel(role: AppRole) {
  if (role === "admin") return "أدمن";
  if (role === "leader") return "قائد فريق";
  if (role === "core") return "عضو العضوية الأساسية";
  if (role === "student") return "عضو العضوية الطلابية";
  return "طالب مسجل";
}

function welcomeMessage(role: AppRole) {
  if (role === "leader") return "أهلاً بك، لديك صلاحيات إدارة الفريق ومتابعة الفعاليات.";
  if (role === "core") return "أهلاً بك في فضاء أعضاء الفريق الأساسي.";
  if (role === "student") return "أهلاً بك في فضاء العضوية الطلابية. تابع تقدمك، نجومك، وشهاداتك.";
  return "أهلاً بك في رواد BME. تعرّف على الرابطة، وقدّم على العضوية لتفتح كامل المزايا.";
}

function ProfileRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-border/60 py-1.5 last:border-b-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="truncate text-sm font-semibold">{value || "—"}</span>
    </li>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-[color:var(--brand-soft)] p-3">
      <p className="text-[10px] font-bold text-brand">{label}</p>
      <p className="mt-1 text-base font-extrabold">{value}</p>
    </div>
  );
}

function QuickLink({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      to={to as any}
      className="flex flex-col items-center gap-1 rounded-xl border bg-background p-3 text-center text-xs font-semibold transition hover:border-brand hover:text-brand"
    >
      <Icon className="h-4 w-4 text-brand" />
      {label}
    </Link>
  );
}
