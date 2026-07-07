import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Field } from "@/components/site/FormControls";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "إنشاء حساب | رابطة رواد BME" },
      { name: "description", content: "أنشئ حسابك في رابطة رواد الهندسة الطبية الحياتية." },
    ],
  }),
  component: SignupPage,
});

type FormState = {
  fullName: string; university: string; stage: string; email: string; phone: string; password: string; confirm: string;
};
const initial: FormState = { fullName: "", university: "", stage: "", email: "", phone: "", password: "", confirm: "" };

function SignupPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<FormState>(initial);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handle = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setData({ ...data, [k]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(data).some((v) => !v.trim())) { setError("يرجى تعبئة جميع الحقول."); return; }
    if (data.password !== data.confirm) { setError("كلمتا المرور غير متطابقتين."); return; }
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: {
          full_name: data.fullName,
          university: data.university,
          stage: data.stage,
          phone: data.phone,
        },
      },
    });
    setLoading(false);
    if (error) {
      setError(error.message.includes("registered") ? "البريد الإلكتروني مسجل مسبقاً." : "تعذّر إنشاء الحساب. تأكد من البيانات وحاول مجدداً.");
      return;
    }
    navigate({ to: "/dashboard" });
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-3xl border bg-card p-8 shadow-card sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl brand-gradient text-brand-foreground">
              <UserPlus className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold">إنشاء حساب جديد</h1>
            <p className="mt-2 text-sm text-muted-foreground">انضم إلى مجتمع رواد BME</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <Field label="الاسم الكامل" value={data.fullName} onChange={handle("fullName")} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="الجامعة" value={data.university} onChange={handle("university")} />
              <Field label="المرحلة الدراسية" value={data.stage} onChange={handle("stage")} />
              <Field label="البريد الإلكتروني" type="email" value={data.email} onChange={handle("email")} />
              <Field label="رقم الهاتف" type="tel" value={data.phone} onChange={handle("phone")} />
              <Field label="كلمة المرور" type="password" value={data.password} onChange={handle("password")} />
              <Field label="تأكيد كلمة المرور" type="password" value={data.confirm} onChange={handle("confirm")} />
            </div>

            {error && (
              <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm font-semibold text-destructive">{error}</p>
            )}

            <button type="submit" disabled={loading} className="w-full rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft transition hover:opacity-95 disabled:opacity-60">
              {loading ? "جارٍ إنشاء الحساب…" : "إنشاء الحساب"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            لديك حساب بالفعل؟{" "}
            <Link to="/login" className="font-bold text-brand hover:opacity-80">تسجيل الدخول</Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
