import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { PageShell } from "@/components/site/PageShell";
import { Field, Select } from "@/components/site/FormControls";
import { AvatarPicker } from "@/components/site/AvatarPicker";
import { useAuth } from "@/hooks/useAuth";
import { getTitleForStars } from "@/lib/titles";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, UserCircle, CheckCircle2, Star } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "الملف الشخصي | رواد BME" }] }),
  component: ProfilePage,
});

type AttendanceHistoryItem = {
  id: string;
  itemTitle: string;
  attendedAt: string;
};

function ProfilePage() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [stage, setStage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceHistoryItem[]>([]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setUniversity(profile.university || "");
      setStage(profile.stage || "");
      setPhone(profile.phone || "");
      setBio(profile.bio || "");
      setAvatarUrl(profile.avatar_url || null);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("workshop_attendance")
        .select("id, attended_at, workshops(title)")
        .eq("user_id", user.id)
        .order("attended_at", { ascending: false })
        .limit(10);
      if (cancelled) return;
      setAttendanceHistory((data ?? []).map((row: any) => ({ id: row.id, itemTitle: row.workshops?.title || "—", attendedAt: row.attended_at })));
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setErr(null);
    setSaved(false);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, university, stage, phone, bio })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      setErr("تعذّر حفظ التغييرات. حاول مرة أخرى.");
      return;
    }
    setSaved(true);
    await refreshProfile();
    setTimeout(() => navigate({ to: "/dashboard" }), 900);
  };

  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">
          جارٍ تحميل البيانات…
        </div>
      </PageShell>
    );
  }

  const stars = profile?.stars ?? 0;
  const title = getTitleForStars(stars);
  const attendanceStats = useMemo(() => ({
    totalWorkshopsAttended: attendanceHistory.length,
    totalEarnedStars: stars,
    history: attendanceHistory,
  }), [attendanceHistory, stars]);

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl brand-gradient text-brand-foreground">
            <UserCircle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">الملف الشخصي</h1>
            <p className="text-sm text-muted-foreground">حدّث صورتك وبياناتك الشخصية في أي وقت.</p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-card">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
            <AvatarPicker
              userId={user?.id ?? ""}
              avatarUrl={avatarUrl}
              fullName={fullName || profile?.full_name}
              onUploaded={(url) => {
                setAvatarUrl(url);
                refreshProfile();
              }}
            />
            <div className="text-center sm:text-right">
              <p className="text-sm text-muted-foreground">اللقب الحالي</p>
              <p className="mt-1 text-lg font-extrabold">{title.name}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {attendanceStats.totalEarnedStars} نجمة
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">إحصائيات الحضور</h2>
              <p className="mt-1 text-sm text-muted-foreground">عرض الحضور والنجوم المكتسبة بشكل مباشر من سجلات الحضور.</p>
            </div>
            <div className="rounded-full bg-[color:var(--brand-soft)] px-3 py-1 text-sm font-semibold text-brand">{attendanceStats.totalEarnedStars} نجمة</div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border bg-background/70 p-4">
              <p className="text-sm font-semibold text-muted-foreground">إجمالي الورش التي حضرتها</p>
              <p className="mt-2 text-2xl font-extrabold">{attendanceStats.totalWorkshopsAttended}</p>
            </div>
            <div className="rounded-2xl border bg-background/70 p-4">
              <p className="text-sm font-semibold text-muted-foreground">النجوم المكتسبة</p>
              <p className="mt-2 text-2xl font-extrabold">{attendanceStats.totalEarnedStars}</p>
            </div>
          </div>
          <div className="mt-4 rounded-2xl border bg-background/70 p-4">
            <p className="text-sm font-semibold text-muted-foreground">سجل الحضور</p>
            {attendanceStats.history.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">لا توجد سجلات حضور بعد.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {attendanceStats.history.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2 text-sm">
                    <span className="font-semibold">{item.itemTitle}</span>
                    <span className="text-xs text-muted-foreground">{new Date(item.attendedAt).toLocaleString("ar")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="mt-6 space-y-5 rounded-3xl border bg-card p-6 shadow-card sm:p-8"
        >
          <Field label="الاسم الكامل" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Field
            label="البريد الإلكتروني"
            value={profile?.email || user?.email || ""}
            onChange={() => {}}
            type="email"
          />
          <Field label="الجامعة" value={university} onChange={(e) => setUniversity(e.target.value)} />
          <Select
            label="المرحلة الدراسية"
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            options={["السنة الأولى", "السنة الثانية", "السنة الثالثة", "السنة الرابعة", "السنة الخامسة", "خريج"]}
          />
          <Field label="رقم الهاتف" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" />
          <div>
            <label className="mb-1.5 block text-sm font-semibold">نبذة عنك (اختياري)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full rounded-xl border bg-background p-3 text-sm focus:border-brand focus:outline-none"
              placeholder="عرّف بنفسك في سطرين…"
            />
          </div>

          {err && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>
          )}
          {saved && (
            <p className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> تم حفظ التغييرات بنجاح.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft transition hover:opacity-95 disabled:opacity-60"
          >
            {saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}
          </button>
        </form>
      </section>
    </PageShell>
  );
}
