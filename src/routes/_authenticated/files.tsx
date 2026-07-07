import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ArrowRight, FileText, Presentation, Video, BookOpen, Download, FolderLock, Lock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/files")({
  head: () => ({ meta: [{ title: "ملفات الورش | رواد BME" }] }),
  component: FilesPage,
});

type Workshop = { id: string; title: string };
type FileRow = { id: string; workshop_id: string; title: string; kind: string; file_url: string };

const KIND_META: Record<string, { label: string; icon: any; color: string }> = {
  slides: { label: "عرض", icon: Presentation, color: "bg-indigo-100 text-indigo-700" },
  recording: { label: "تسجيل", icon: Video, color: "bg-rose-100 text-rose-700" },
  reference: { label: "مرجع", icon: BookOpen, color: "bg-emerald-100 text-emerald-700" },
  file: { label: "ملف", icon: FileText, color: "bg-slate-100 text-slate-700" },
};

function FilesPage() {
  const { role, loading } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [files, setFiles] = useState<FileRow[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    (async () => {
      const [w, f] = await Promise.all([
        supabase.from("workshops").select("id,title").order("created_at", { ascending: false }),
        supabase.from("workshop_files").select("id,workshop_id,title,kind,file_url").order("created_at", { ascending: false }),
      ]);
      setWorkshops((w.data ?? []) as Workshop[]);
      setFiles((f.data ?? []) as FileRow[]);
      setBusy(false);
    })();
  }, []);

  if (loading) {
    return <PageShell><div className="py-24 text-center text-muted-foreground">جارٍ التحميل…</div></PageShell>;
  }

  if (role === "user") {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border bg-card p-10 shadow-soft">
            <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-extrabold">ملفات الورش متاحة للأعضاء فقط</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              قدّم على العضوية الطلابية للوصول إلى ملفات الورش، العروض، التسجيلات، والمراجع.
            </p>
            <Link to="/membership/student" className="mt-6 inline-flex rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft">
              التقديم على العضوية الطلابية
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowRight className="h-4 w-4" /> العودة إلى لوحة التحكم
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold">ملفات الورش</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          ملفات وعروض وتسجيلات ومراجع كل ورشة في قسم خاص بها.
        </p>

        {busy ? (
          <p className="mt-12 text-center text-muted-foreground">جارٍ التحميل…</p>
        ) : workshops.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <FolderLock className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold">لا توجد ورش حالياً</p>
            <p className="mt-2 text-xs text-muted-foreground">ستظهر ملفات الورش هنا بمجرد إضافتها.</p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {workshops.map((w) => {
              const wf = files.filter((f) => f.workshop_id === w.id);
              return (
                <div key={w.id} className="rounded-3xl border bg-card p-6 shadow-card">
                  <h2 className="text-base font-extrabold">{w.title}</h2>
                  {wf.length === 0 ? (
                    <p className="mt-3 text-xs text-muted-foreground">لا توجد ملفات لهذه الورشة بعد.</p>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {wf.map((f) => {
                        const meta = KIND_META[f.kind] || KIND_META.file;
                        const Icon = meta.icon;
                        return (
                          <a
                            key={f.id}
                            href={f.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex items-center justify-between gap-3 rounded-2xl border bg-background p-4 transition hover:border-brand"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${meta.color}`}>
                                <Icon className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold">{f.title}</p>
                                <p className="text-[11px] text-muted-foreground">{meta.label}</p>
                              </div>
                            </div>
                            <Download className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-brand" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </PageShell>
  );
}
