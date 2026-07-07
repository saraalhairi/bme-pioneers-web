import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { LogIn } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Field } from "@/components/site/FormControls";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { demoRoleOptions, setDemoAccessRole } from "@/lib/dev-demo";
import type { AppRole } from "@/hooks/useAuth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | رابطة رواد BME" },
      { name: "description", content: "تسجيل الدخول إلى حسابك في رابطة رواد الهندسة الطبية الحياتية." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("بيانات الدخول غير صحيحة. يرجى المحاولة مرة أخرى.");
      return;
    }
    navigate({ to: "/dashboard" });
  };

  const handleDemoAccess = (role: AppRole) => {
    setDemoAccessRole(role);
    setDemoOpen(false);
    navigate({ to: "/dashboard" });
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:py-24">
        <div className="rounded-3xl border bg-card p-8 shadow-card sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl brand-gradient text-brand-foreground">
              <LogIn className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold">تسجيل الدخول</h1>
            <p className="mt-2 text-sm text-muted-foreground">أهلاً بعودتك إلى رواد BME</p>
          </div>

          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className="mb-6 w-full rounded-full border border-dashed border-brand/40 bg-brand/5 px-6 py-3 text-sm font-bold text-brand transition hover:bg-brand/10"
          >
            Demo Access
          </button>

          <form onSubmit={onSubmit} className="space-y-5">
            <Field label="البريد الإلكتروني" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field label="كلمة المرور" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

            {error && (
              <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm font-semibold text-destructive">{error}</p>
            )}

            <button type="submit" disabled={loading} className="w-full rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft transition hover:opacity-95 disabled:opacity-60">
              {loading ? "جارٍ الدخول…" : "تسجيل الدخول"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            ليس لديك حساب؟{" "}
            <Link to="/signup" className="font-bold text-brand hover:opacity-80">إنشاء حساب</Link>
          </p>
        </div>
      </section>

      <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Developer Mode</DialogTitle>
            <DialogDescription>Choose a demo role to preview the dashboard without authentication or a backend connection.</DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-2">
            {demoRoleOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleDemoAccess(option.value)}
                className="w-full rounded-2xl border bg-background p-4 text-left transition hover:border-brand hover:bg-brand/5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-foreground">{option.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{option.description}</p>
                  </div>
                  <span className="text-sm font-semibold text-brand">Open</span>
                </div>
              </button>
            ))}
          </div>

          <p className="mt-2 text-xs text-muted-foreground">This is temporary and only intended for local UI testing.</p>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
