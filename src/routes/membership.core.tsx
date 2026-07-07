import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Users, ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Field, TextArea, Select, SuccessCard } from "@/components/site/FormControls";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/membership/core")({
  head: () => ({
    meta: [
      { title: "العضوية الأساسية | رابطة رواد BME" },
      { name: "description", content: "نموذج التقديم على العضوية الأساسية للعمل ضمن فرق رابطة رواد الهندسة الطبية الحياتية." },
    ],
  }),
  component: CoreMembershipPage,
});

type FormState = {
  fullName: string; university: string; stage: string; email: string; phone: string; reason: string;
  team: string; q1: string; q2: string; q3: string; q4: string;
};

const initial: FormState = {
  fullName: "", university: "", stage: "", email: "", phone: "", reason: "",
  team: "", q1: "", q2: "", q3: "", q4: "",
};

const TEAMS = ["الفريق العلمي", "فريق الميديا", "فريق السفراء والتنظيم"];

function CoreMembershipPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [data, setData] = useState<FormState>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/login" });
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (profile) {
      setData((d) => ({
        ...d,
        fullName: d.fullName || profile.full_name || "",
        university: d.university || profile.university || "",
        stage: d.stage || profile.stage || "",
        email: d.email || profile.email || user?.email || "",
        phone: d.phone || profile.phone || "",
      }));
    }
  }, [profile, user]);

  const handle = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setData({ ...data, [k]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(data).some((v) => !v.trim())) { setError("يرجى تعبئة جميع الحقول قبل الإرسال."); return; }
    if (!user) { setError("يرجى تسجيل الدخول أولاً."); return; }
    setError(null);
    setLoading(true);
    const { error: insErr } = await supabase.from("membership_applications").insert({
      user_id: user.id,
      type: "core",
      full_name: data.fullName,
      university: data.university,
      stage: data.stage,
      email: data.email,
      phone: data.phone,
      reason: data.reason,
      team: data.team,
      answers: { q1: data.q1, q2: data.q2, q3: data.q3, q4: data.q4 },
    });
    setLoading(false);
    if (insErr) { setError("تعذّر إرسال الطلب. حاول مجدداً."); return; }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <PageShell>
        <SuccessCard title="تم استلام طلبك" message="تم استلام طلبك وسيتم التواصل معك في حال اجتياز مرحلة التقييم الأولي." />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20 lg:px-8">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--accent2)] text-white">
            <Users className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">نموذج العضوية الأساسية</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">يرجى تعبئة جميع الحقول التالية. جميع الحقول إجبارية.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6 rounded-3xl border bg-card p-6 shadow-card sm:p-10">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="الاسم الكامل" value={data.fullName} onChange={handle("fullName")} />
            <Field label="الجامعة" value={data.university} onChange={handle("university")} />
            <Field label="المرحلة الدراسية" value={data.stage} onChange={handle("stage")} />
            <Field label="البريد الإلكتروني" type="email" value={data.email} onChange={handle("email")} />
            <Field label="رقم الهاتف" type="tel" value={data.phone} onChange={handle("phone")} />
            <Field label="سبب الانضمام للرابطة" value={data.reason} onChange={handle("reason")} />
            <div className="sm:col-span-2">
              <Select label="اختيار الفريق" value={data.team} onChange={handle("team")} options={TEAMS} />
            </div>
          </div>

          <TextArea label="ماذا تعرف عن الرابطة وما الذي جذبك إليها؟" value={data.q1} onChange={handle("q1")} />
          <TextArea label="ما المهارات الشخصية التي تمتلكها؟" value={data.q2} onChange={handle("q2")} />
          <TextArea label="ما الأعمال أو الخبرات السابقة التي لديك؟" value={data.q3} onChange={handle("q3")} />
          <TextArea label="في أي فريق ترى نفسك؟ ولماذا؟" value={data.q4} onChange={handle("q4")} />

          {error && (
            <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm font-semibold text-destructive">{error}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link to="/join" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-brand">
              <ArrowLeft className="h-4 w-4 rotate-180" />
              العودة
            </Link>
            <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-full brand-gradient px-8 py-3 text-sm font-bold text-brand-foreground shadow-soft transition hover:opacity-95 disabled:opacity-60">
              {loading ? "جارٍ الإرسال…" : "إرسال الطلب"}
            </button>
          </div>
        </form>
      </section>
    </PageShell>
  );
}
