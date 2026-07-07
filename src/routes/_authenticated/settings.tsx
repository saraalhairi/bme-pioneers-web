import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Settings as SettingsIcon, KeyRound, LogOut, Bell, ShieldCheck, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "الإعدادات | رواد BME" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSite, setNotifSite] = useState(true);

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setDone(false);
    if (newPassword.length < 6) {
      setErr("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
      return;
    }
    if (newPassword !== confirm) {
      setErr("كلمتا المرور غير متطابقتين.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);
    if (error) {
      setErr("تعذّر تغيير كلمة المرور. حاول مرة أخرى.");
      return;
    }
    setDone(true);
    setNewPassword("");
    setConfirm("");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <div className="mt-4 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl brand-gradient text-brand-foreground">
            <SettingsIcon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">الإعدادات</h1>
            <p className="text-sm text-muted-foreground">إدارة الحساب والإشعارات والأمان.</p>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {/* Account */}
          <Section title="بيانات الحساب" icon={ShieldCheck}>
            <Row label="البريد الإلكتروني" value={user?.email || "—"} />
            <Row label="معرّف الحساب" value={(user?.id || "").slice(0, 8) + "…"} />
          </Section>

          {/* Password */}
          <Section title="تغيير كلمة المرور" icon={KeyRound}>
            <form onSubmit={onChangePassword} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">كلمة المرور الجديدة</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border bg-background p-3 text-sm focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full rounded-xl border bg-background p-3 text-sm focus:border-brand focus:outline-none"
                />
              </div>
              {err && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</p>}
              {done && (
                <p className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> تم تحديث كلمة المرور.
                </p>
              )}
              <button
                disabled={busy}
                className="rounded-full brand-gradient px-6 py-2 text-sm font-bold text-brand-foreground shadow-soft disabled:opacity-60"
              >
                {busy ? "جارٍ الحفظ…" : "تحديث كلمة المرور"}
              </button>
            </form>
          </Section>

          {/* Notifications */}
          <Section title="تفضيلات الإشعارات" icon={Bell}>
            <ToggleRow label="إشعارات الموقع" checked={notifSite} onChange={setNotifSite} />
            <ToggleRow label="إشعارات البريد الإلكتروني" checked={notifEmail} onChange={setNotifEmail} />
            <p className="mt-2 text-[11px] text-muted-foreground">
              ستُحفظ هذه التفضيلات على حسابك قريباً.
            </p>
          </Section>

          {/* Danger zone */}
          <Section title="جلسة الدخول" icon={LogOut}>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2 text-sm font-bold text-red-700 transition hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" /> تسجيل الخروج من جميع الأجهزة
            </button>
          </Section>
        </div>
      </section>
    </PageShell>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-card">
      <div className="mb-4 flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-[color:var(--brand-soft)] text-brand">
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="text-base font-extrabold">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/60 py-2 text-sm last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate font-semibold">{value}</span>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm">
      <span className="font-semibold">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
          checked ? "bg-brand" : "bg-muted"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            checked ? "translate-x-1" : "-translate-x-6"
          }`}
        />
      </button>
    </label>
  );
}
