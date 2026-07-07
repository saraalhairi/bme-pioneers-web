import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { ArrowRight, FolderLock, FileText, BookOpen, Download, Lock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/resources")({
  head: () => ({ meta: [{ title: "المواد الحصرية | رواد BME" }] }),
  component: ResourcesPage,
});

const resources = [
  { id: "1", title: "دليل أعضاء الرابطة الداخلي", category: "ملف PDF", icon: FileText },
  { id: "2", title: "المكتبة العلمية المتقدمة", category: "تجميعة مصادر", icon: BookOpen },
  { id: "3", title: "نماذج العمل الداخلي", category: "ملف PDF", icon: FileText },
  { id: "4", title: "أرشيف الفعاليات السابقة", category: "مجلد", icon: FolderLock },
];

function ResourcesPage() {
  const { role, loading } = useAuth();

  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">
          جارٍ التحميل…
        </div>
      </PageShell>
    );
  }

  if (role !== "core") {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border bg-card p-10 shadow-soft">
            <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-extrabold">محتوى حصري لأعضاء العضوية الأساسية</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              هذه المواد متاحة فقط لأعضاء العضوية الأساسية. يمكنك التقديم للحصول
              على هذه العضوية من صفحة الانضمام.
            </p>
            <Link
              to="/membership/core"
              className="mt-6 inline-flex items-center gap-2 rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft"
            >
              التقديم على العضوية الأساسية
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">الملفات والمواد الحصرية</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          مواد داخلية مخصّصة لأعضاء العضوية الأساسية فقط.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {resources.map((r) => (
            <article
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-5 shadow-card"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl brand-gradient text-brand-foreground">
                  <r.icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">{r.title}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.category}</p>
                </div>
              </div>
              <button className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-2 text-xs font-bold transition hover:border-brand hover:text-brand">
                <Download className="h-3.5 w-3.5" /> تحميل
              </button>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
