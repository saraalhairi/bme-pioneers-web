import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { CalendarDays, Camera, Search, Sparkles, Users, CheckCircle2, Clock3, Star } from "lucide-react";

export const Route = createFileRoute("/_authenticated/attendance-session")({
  validateSearch: (search: Record<string, unknown>) => ({
    workshopId: typeof search.workshopId === "string" ? search.workshopId : undefined,
    itemType: search.itemType === "event" ? "event" : "workshop",
  }),
  head: () => ({ meta: [{ title: "جلسة الحضور | رابطة رواد BME" }] }),
  component: AttendanceSessionPage,
});

type AttendanceRecord = {
  id: string;
  memberName: string;
  membershipType: string;
  memberAvatarUrl: string | null;
  itemTitle: string;
  attendedAt: string;
};

type WorkshopItem = { id: string; title: string; starts_at: string | null; points_reward: number | null };

type EventItem = { id: string; title: string; starts_at: string | null; points_reward?: number | null };

function AttendanceSessionPage() {
  const { role } = useAuth();
  const { workshopId, itemType } = Route.useSearch();
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [item, setItem] = useState<WorkshopItem | EventItem | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [scanValue, setScanValue] = useState("");
  const [scannerReady, setScannerReady] = useState(false);

  const canManage = role === "leader" || role === "admin";

  useEffect(() => {
    if (!canManage) return;
    let cancelled = false;
    const loadItem = async () => {
      const targetId = workshopId;
      if (!targetId) {
        const table = itemType === "event" ? "events" : "workshops";
        const { data } = await supabase.from(table).select("id,title,starts_at,points_reward").order("starts_at", { ascending: true }).limit(1);
        const fallback = data?.[0] as WorkshopItem | EventItem | undefined;
        if (!cancelled && fallback) {
          setItem(fallback);
          await loadAttendanceRecords(fallback.id);
        }
        return;
      }
      const table = itemType === "event" ? "events" : "workshops";
      const { data } = await supabase.from(table).select("id,title,starts_at,points_reward").eq("id", targetId).maybeSingle();
      if (!cancelled && data) {
        setItem(data as WorkshopItem | EventItem);
        await loadAttendanceRecords(targetId);
      }
    };
    const loadAttendanceRecords = async (targetId: string) => {
      const { data } = await supabase
        .from("workshop_attendance")
        .select("id, attended_at, workshops(title), profiles(full_name, avatar_url)")
        .eq("workshop_id", targetId)
        .order("attended_at", { ascending: false });
      if (!cancelled) {
        setRecords((data ?? []).map((row: any) => ({
          id: row.id,
          memberName: row.profiles?.full_name || "—",
          membershipType: "عضو",
          memberAvatarUrl: row.profiles?.avatar_url ?? null,
          itemTitle: row.workshops?.title || "—",
          attendedAt: row.attended_at,
        })));
      }
    };
    void loadItem();
    return () => {
      cancelled = true;
    };
  }, [canManage, workshopId, itemType]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!canManage || typeof window === "undefined") return;

    const scannerElement = document.getElementById("attendance-qr-scanner");
    if (!scannerElement) return;

    const scanner = new Html5QrcodeScanner(
      "attendance-qr-scanner",
      { fps: 10, qrbox: { width: 220, height: 220 }, rememberLastUsedCamera: true },
      false,
    );

    scanner.render(
      (decodedText) => {
        setScanValue(decodedText);
        setNotice("تم التقاط رمز العضو بنجاح.");
        scanner.clear().catch(() => undefined);
      },
      () => undefined,
    );

    setScannerReady(true);

    return () => {
      scanner.clear().catch(() => undefined);
    };
  }, [canManage]);

  const stats = useMemo(() => ({
    totalCount: records.length,
    uniqueMembers: new Set(records.map((record) => record.memberName)).size,
    totalStars: records.length,
  }), [records]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return records;
    return records.filter((record) => record.memberName.toLowerCase().includes(term));
  }, [records, search]);

  const handleScan = async () => {
    if (!item || !scanValue.trim()) {
      setNotice("يرجى إدخال رمز العضو أولاً.");
      return;
    }
    const membershipCode = scanValue.trim();
    const { data: membershipRow } = await supabase.from("membership_codes").select("user_id").eq("code", membershipCode).maybeSingle();
    if (!membershipRow?.user_id) {
      setNotice("لم يتم العثور على عضو بهذا الرمز.");
      return;
    }
    const { data: existingAttendance } = await supabase
      .from("workshop_attendance")
      .select("id")
      .eq("user_id", membershipRow.user_id)
      .eq("workshop_id", item.id)
      .maybeSingle();
    if (existingAttendance) {
      setNotice("تم تسجيل حضور هذا العضو مسبقاً");
      return;
    }
    const { error } = await supabase.from("workshop_attendance").insert({
      user_id: membershipRow.user_id,
      workshop_id: item.id,
      marked_by: null,
      attended_at: new Date().toISOString(),
    });
    if (error) {
      setNotice("تعذر تسجيل الحضور. حاول مرة أخرى.");
      return;
    }
    const { data: profileData } = await supabase.from("profiles").select("id,stars").eq("id", membershipRow.user_id).maybeSingle();
    if (profileData) {
      await supabase.from("profiles").update({ stars: (profileData.stars ?? 0) + 1 }).eq("id", membershipRow.user_id);
    }
    setScanValue("");
    setNotice("تم تسجيل الحضور بنجاح.");
    const { data: refreshed } = await supabase
      .from("workshop_attendance")
      .select("id, attended_at, workshops(title), profiles(full_name, avatar_url)")
      .eq("workshop_id", item.id)
      .order("attended_at", { ascending: false });
    setRecords((refreshed ?? []).map((row: any) => ({
      id: row.id,
      memberName: row.profiles?.full_name || "—",
      membershipType: "عضو",
      memberAvatarUrl: row.profiles?.avatar_url ?? null,
      itemTitle: row.workshops?.title || "—",
      attendedAt: row.attended_at,
    })));
  };

  if (!canManage) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border bg-card p-8 text-right shadow-card">
            <h1 className="text-2xl font-extrabold">جلسة الحضور</h1>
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
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl brand-gradient p-6 text-brand-foreground shadow-soft sm:p-8">
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">
                <Camera className="h-3.5 w-3.5" />
                جلسة الحضور
              </span>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{item?.title || "اختيار عنصر"}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">
                استخدم رمز العضو المسجل في الملف الشخصي أو لوحة الأعضاء لإتمام الحضور.
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 text-sm font-semibold backdrop-blur">
              <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4" /> {item?.starts_at ? new Date(item.starts_at).toLocaleDateString("ar") : "—"}</div>
            </div>
          </div>
        </div>

        {notice ? <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</div> : null}

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">مسح QR</h2>
              <div className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">عدد الحضور الحالي: {stats.totalCount}</div>
            </div>

            <div className="mt-6 rounded-3xl border border-dashed border-brand/40 bg-background/70 p-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[color:var(--brand-soft)] text-brand">
                <Camera className="h-10 w-10" />
              </div>
              <p className="mt-4 text-sm font-semibold">منطقة مسح QR</p>
              <p className="mt-2 text-sm text-muted-foreground">امسح رمز العضو مباشرةً من الكاميرا أو أدخله يدويًا إذا لزم الأمر.</p>
              <div id="attendance-qr-scanner" className="mt-5 rounded-2xl border border-border bg-background p-3" />
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <input value={scanValue} onChange={(event) => setScanValue(event.target.value)} placeholder="أدخل رمز العضو" className="h-11 rounded-2xl border border-border bg-background px-4 text-sm outline-none" />
                <button onClick={() => { void handleScan(); }} className="rounded-full brand-gradient px-5 py-2.5 text-sm font-semibold text-brand-foreground shadow-soft">تسجيل حضور</button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{scannerReady ? "المسح جاهز لاستخدام الكاميرا." : "جارٍ تهيئة الكاميرا…"}</p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Users className="h-4 w-4" /> الحضور</div>
                <p className="mt-2 text-2xl font-extrabold">{stats.totalCount}</p>
              </div>
              <div className="rounded-2xl border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><CheckCircle2 className="h-4 w-4" /> أعضاء مميزين</div>
                <p className="mt-2 text-2xl font-extrabold">{stats.uniqueMembers}</p>
              </div>
              <div className="rounded-2xl border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Star className="h-4 w-4" /> نجوم مكتسبة</div>
                <p className="mt-2 text-2xl font-extrabold">{stats.totalStars}</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border bg-card p-6 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold">قائمة الحضور</h2>
              <div className="text-sm text-muted-foreground">{records.length} سجل</div>
            </div>

            <label className="mt-4 flex items-center gap-2 rounded-2xl border border-border bg-background px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن اسم العضو" className="w-full bg-transparent text-sm outline-none" />
            </label>

            <div className="mt-4 space-y-3">
              {filteredRecords.length === 0 ? (
                <div className="rounded-2xl border border-dashed bg-background/70 p-5 text-sm text-muted-foreground">لا يوجد حضور مسجل بعد.</div>
              ) : (
                filteredRecords.map((record) => (
                  <div key={record.id} className="rounded-2xl border bg-background/70 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {record.memberAvatarUrl ? <img src={record.memberAvatarUrl} alt={record.memberName} className="h-12 w-12 rounded-full object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">م</div>}
                        <div>
                          <h3 className="text-sm font-extrabold">{record.memberName}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{record.membershipType}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{record.itemTitle}</p>
                        </div>
                      </div>
                      <div className="text-left text-xs text-muted-foreground">
                        <div className="flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{new Date(record.attendedAt).toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" })}</div>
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
