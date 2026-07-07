import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap, Users, ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "انضم إلينا | رابطة رواد الهندسة الطبية الحياتية" },
      { name: "description", content: "اختر نوع العضوية المناسب لك للانضمام إلى رابطة رواد الهندسة الطبية الحياتية." },
      { property: "og:title", content: "انضم إلى رابطة رواد BME" },
      { property: "og:description", content: "العضوية الطلابية أو العضوية الأساسية — اختر طريقك للانضمام." },
    ],
  }),
  component: JoinPage,
});

function JoinPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold text-brand">انضم إلينا</span>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            كن جزءاً من <span className="text-brand-gradient">رواد BME</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            اختر نوع العضوية الذي يناسب طموحك ومستوى مشاركتك في الرابطة.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          <MembershipCard
            icon={GraduationCap}
            badge="عضوية طلابية"
            title="العضوية الطلابية"
            desc="للطلاب الراغبين بالمشاركة في الورش والفعاليات والأنشطة الخاصة بالرابطة."
            to="/membership/student"
          />
          <MembershipCard
            icon={Users}
            badge="عضوية أساسية"
            title="العضوية الأساسية"
            desc="للأعضاء الراغبين بالعمل داخل فرق الرابطة والمساهمة في تطوير أنشطتها ومشاريعها."
            to="/membership/core"
            highlighted
          />
        </div>
      </section>
    </PageShell>
  );
}

function MembershipCard({
  icon: Icon,
  badge,
  title,
  desc,
  to,
  highlighted,
}: {
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  title: string;
  desc: string;
  to: string;
  highlighted?: boolean;
}) {
  return (
    <div className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-card p-8 shadow-card transition hover:-translate-y-1 hover:shadow-soft ${highlighted ? "ring-2 ring-[color:var(--accent2)]/40" : ""}`}>
      <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${highlighted ? "bg-[color:var(--accent2)] text-white" : "brand-gradient text-brand-foreground"}`}>
        <Icon className="h-7 w-7" />
      </div>
      <span className="text-xs font-bold text-brand">{badge}</span>
      <h2 className="mt-2 text-2xl font-extrabold">{title}</h2>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
      <Link
        to={to}
        className="mt-8 inline-flex items-center justify-center gap-2 rounded-full brand-gradient px-6 py-3 text-sm font-bold text-brand-foreground shadow-soft transition hover:opacity-95"
      >
        التقديم الآن
        <ArrowLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}
