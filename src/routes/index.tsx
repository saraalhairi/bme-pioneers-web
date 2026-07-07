import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, LogIn, UserPlus, CalendarDays, MapPin, Clock, ArrowLeft, Mail, Instagram, Facebook, Linkedin, Twitter, Sparkles, Target, HeartPulse, Lightbulb, Users, Globe } from "lucide-react";
import logo from "@/assets/bme-pioneers-logo.jpg.asset.json";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "رابطة رواد الهندسة الطبية الحياتية | BME Pioneers" },
      { name: "description", content: "فعاليات وورش ومبادرات لطلاب الهندسة الطبية الحياتية — انضم إلى مجتمع رواد BME." },
      { property: "og:title", content: "رابطة رواد الهندسة الطبية الحياتية" },
      { property: "og:description", content: "فعاليات وورش ومبادرات لطلاب الهندسة الطبية الحياتية." },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

const upcomingEvents = [
  {
    title: "ملتقى رواد الهندسة الطبية السنوي",
    date: "١٢ يوليو ٢٠٢٦",
    location: "قاعة المؤتمرات الكبرى",
    tag: "ملتقى",
    desc: "يوم كامل من المحاضرات والنقاشات مع نخبة من المهندسين والأطباء والمبتكرين.",
  },
  {
    title: "معرض المشاريع الطلابية",
    date: "٢٨ يوليو ٢٠٢٦",
    location: "مبنى كلية الهندسة",
    tag: "معرض",
    desc: "عرض لمشاريع التخرج وابتكارات الطلاب في الأجهزة الطبية والذكاء الاصطناعي الطبي.",
  },
  {
    title: "هاكاثون الابتكار الصحي",
    date: "١٥ أغسطس ٢٠٢٦",
    location: "حاضنة الأعمال التقنية",
    tag: "هاكاثون",
    desc: "تحدٍ ابتكاري لمدة ٤٨ ساعة لتطوير حلول طبية باستخدام التكنولوجيا الحديثة.",
  },
];

const upcomingWorkshops = [
  {
    title: "تصميم الأجهزة الطبية باستخدام Arduino",
    instructor: "م. أحمد الخطيب",
    duration: "٣ جلسات",
    level: "مبتدئ",
  },
  {
    title: "أساسيات معالجة الإشارات الحيوية",
    instructor: "د. سارة منصور",
    duration: "٥ جلسات",
    level: "متوسط",
  },
  {
    title: "الذكاء الاصطناعي في التشخيص الطبي",
    instructor: "د. خالد العبدالله",
    duration: "٤ جلسات",
    level: "متقدم",
  },
];

const goals = [
  {
    icon: Lightbulb,
    title: "تعزيز الوعي العلمي",
    desc: "تشجيع الطلبة على المشاركة في المؤتمرات والمعارض الطبية وتوسيع آفاقهم المعرفية.",
  },
  {
    icon: MapPin,
    title: "مبادرات داخل العراق",
    desc: "تنظيم فعاليات ومبادرات طبية لدعم الابتكار المحلي وخدمة المجتمع.",
  },
  {
    icon: Globe,
    title: "تمثيل التخصص",
    desc: "إبراز هندسة الطب الحياتي في المحافل العلمية محلياً ودولياً.",
  },
  {
    icon: Target,
    title: "تطوير المهارات",
    desc: "إقامة ورش تخصصية ودورات تدريبية لتطوير قدرات الطلبة العملية.",
  },
];

const galleryImages = [gallery1, gallery2, gallery3, gallery4];

function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <Section id="events" eyebrow="جدول الفعاليات" title="فعالياتنا" subtitle="فعالياتنا القادمة… كن جزءاً من التميز والتأثير.">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((e) => <EventCard key={e.title} {...e} />)}
        </div>
      </Section>
      <Section id="workshops" eyebrow="تدريب عملي" title="الورش القادمة" subtitle="ورش تدريبية مكثفة لتطوير مهاراتك التقنية والعملية.">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcomingWorkshops.map((w) => <WorkshopCard key={w.title} {...w} />)}
        </div>
      </Section>
      <About />
      <Section id="achievements" eyebrow="رسالتنا" title="أهدافنا" subtitle="نحو مستقبل يجمع الهندسة بالإنسانية — أهدافنا تُنير الطريق.">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {goals.map((g) => (
            <div key={g.title} className="group rounded-2xl border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl brand-gradient text-brand-foreground">
                <g.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-bold">{g.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{g.desc}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section id="gallery" eyebrow="من فعالياتنا" title="معرض الصور" subtitle="لحظات من أنشطتنا وفعالياتنا الطلابية.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {galleryImages.map((src, i) => (
            <div key={i} className={`group relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 md:col-span-2 md:row-span-2" : ""}`}>
              <img src={src} alt={`صورة ${i + 1} من فعاليات الرابطة`} loading="lazy" width={1024} height={1024} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </Section>
      <CTA />
      <Footer />
    </div>
  );
}

function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const handleSignOut = async () => { await signOut(); navigate({ to: "/" }); };
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-3">
          <img src={logo.url} alt="شعار رابطة رواد BME" className="h-10 w-10 rounded-lg object-contain" />
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-extrabold">
              <span className="text-brand">رواد</span>
              <span className="text-[color:var(--accent2)]"> BME</span>
            </span>
            <span className="text-[11px] font-semibold text-[color:var(--accent2)]">هندسة الطب الحياتي</span>
          </div>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground lg:flex">
          <a href="#about" className="transition hover:text-brand">من نحن</a>
          <a href="#events" className="transition hover:text-brand">الفعاليات</a>
          <a href="#workshops" className="transition hover:text-brand">الورش</a>
          <a href="#achievements" className="transition hover:text-brand">أهدافنا</a>
          <a href="#gallery" className="transition hover:text-brand">المعرض</a>
          {user && <Link to="/dashboard" className="transition hover:text-brand">لوحتي</Link>}
        </nav>
        <div className="flex items-center gap-2">
          <button aria-label="الإشعارات" className="relative grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-brand">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[color:var(--accent2)]" />
          </button>
          {user ? (
            <>
              <Link to="/dashboard" className="hidden items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand sm:inline-flex">
                <LogIn className="h-4 w-4" />
                لوحتي
              </Link>
              <button onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-brand-foreground shadow-soft transition hover:opacity-95">
                خروج
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand sm:inline-flex">
                <LogIn className="h-4 w-4" />
                تسجيل الدخول
              </Link>
              <Link to="/join" className="inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-brand-foreground shadow-soft transition hover:opacity-95">
                <UserPlus className="h-4 w-4" />
                انضم إلينا
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-[color:var(--brand)]/15 blur-3xl" />
        <div className="absolute -left-24 top-40 h-96 w-96 rounded-full bg-[color:var(--accent2)]/15 blur-3xl" />
      </div>
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24 lg:px-8">
        <div className="text-right">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            رابطة طلابية أكاديمية
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            مرحباً بكم في رابطة
            <span className="block text-brand-gradient">رواد الهندسة الطبية الحياتية</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            مجتمع طلابي يجمع شغف الهندسة بإنسانية الطب، ويعمل على تمكين الطلاب من خلال الفعاليات، الورش، والمشاريع البحثية التي تصنع جيلاً قادراً على ابتكار الحلول الصحية للمستقبل.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#about" className="inline-flex items-center gap-2 rounded-full brand-gradient px-6 py-3 text-sm font-semibold text-brand-foreground shadow-soft transition hover:opacity-95">
              تعرف على الرابطة
              <ArrowLeft className="h-4 w-4" />
            </a>
            <a href="#events" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand">
              الفعاليات القادمة
            </a>
          </div>
        </div>
        <div className="relative mx-auto flex w-full max-w-md items-center justify-center lg:max-w-lg">
          <div className="absolute inset-0 brand-gradient-soft rounded-[2.5rem] blur-2xl opacity-70" />
          <div className="relative rounded-[2.5rem] border border-border bg-card p-6 shadow-soft sm:p-10">
            <img src={logo.url} alt="شعار رابطة رواد الهندسة الطبية الحياتية" width={1024} height={1024} className="h-auto w-full object-contain" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Section({ id, eyebrow, title, subtitle, children }: { id?: string; eyebrow: string; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20 lg:px-8">
      <div className="mb-10 max-w-2xl text-right">
        <span className="text-sm font-bold text-brand">{eyebrow}</span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function EventCard({ title, date, location, desc, tag }: { title: string; date: string; location: string; desc: string; tag: string }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-soft">
      <div className="brand-gradient relative h-32 p-5">
        <span className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur">
          {tag}
        </span>
        <div className="absolute bottom-4 right-5 text-white">
          <CalendarDays className="h-8 w-8 opacity-90" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-bold leading-snug">{title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
        <div className="mt-5 flex flex-wrap items-center gap-4 border-t pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-brand" />{date}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[color:var(--accent2)]" />{location}</span>
        </div>
      </div>
    </article>
  );
}

function WorkshopCard({ title, instructor, duration, level }: { title: string; instructor: string; duration: string; level: string }) {
  return (
    <article className="group rounded-2xl border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-[color:var(--brand-soft)] text-brand">
          <Target className="h-6 w-6" />
        </div>
        <span className="rounded-full bg-[color:var(--accent)] px-3 py-1 text-xs font-bold text-[color:var(--accent-foreground)]">{level}</span>
      </div>
      <h3 className="text-lg font-bold leading-snug">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">المدرب: {instructor}</p>
      <div className="mt-5 flex items-center justify-between border-t pt-4 text-xs">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Clock className="h-4 w-4 text-brand" />{duration}</span>
        <a href="#" className="font-semibold text-brand transition hover:text-[color:var(--accent2)]">
          سجل الآن ←
        </a>
      </div>
    </article>
  );
}

function About() {
  const pillars = [
    { icon: Users, title: "مجتمع متعاون", desc: "بيئة طلابية محفّزة على التعلّم وتبادل الخبرات." },
    { icon: Lightbulb, title: "ابتكار حقيقي", desc: "مشاريع وأفكار تستهدف تحديات صحية فعلية." },
    { icon: HeartPulse, title: "رسالة إنسانية", desc: "نضع الإنسان في قلب كل ما نصنعه من تكنولوجيا." },
  ];
  return (
    <section id="about" className="relative bg-[color:var(--surface)] py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <span className="text-sm font-bold text-brand">من نحن</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            نصنع جيل المهندسين الذي يلامس الحياة
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            رابطة رواد هندسة الطب الحياتي هي مبادرة طلابية وطنية تأسست على يد نخبة من طلبة قسم هندسة الطب الحياتي بهدف تمكين الشباب علمياً ومهنياً وإنسانياً، وتحويل التخصص إلى منبر فاعل لخدمة الإنسان والمجتمع.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {pillars.map((p) => (
            <div key={p.title} className="rounded-2xl border bg-card p-6 shadow-card">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl brand-gradient text-brand-foreground">
                <p.icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
            </div>
          ))}
          <div className="rounded-2xl brand-gradient p-6 text-brand-foreground shadow-soft sm:col-span-2">
            <h3 className="text-lg font-bold">رؤيتنا</h3>
            <p className="mt-2 text-sm leading-relaxed opacity-95">
              أن نكون الرابطة الطلابية الرائدة في الهندسة الطبية الحياتية، نُسهم في إعداد كوادر قادرة على قيادة التحول الرقمي والابتكار في القطاع الصحي.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl brand-gradient p-10 text-center text-brand-foreground shadow-soft sm:p-16">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 80%, white 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="relative">
          <h2 className="text-3xl font-extrabold sm:text-4xl">جاهز لتكون من الرواد؟</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed opacity-95">
            انضم إلى مجتمع رواد BME واحصل على فرص حصرية للتعلم، التطوع، والمشاركة في فعالياتنا.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/join" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand transition hover:bg-white/90">
              <UserPlus className="h-4 w-4" />
              انضم الآن
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
              <LogIn className="h-4 w-4" />
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-[color:var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <img src={logo.url} alt="شعار الرابطة" className="h-12 w-12 rounded-lg object-contain" />
            <div>
              <p className="font-extrabold">رابطة رواد BME</p>
              <p className="text-xs text-muted-foreground">الهندسة الطبية الحياتية</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            رابطة طلابية تهدف إلى تمكين طلاب الهندسة الطبية الحياتية من خلال الفعاليات، الورش، والمبادرات التي تخدم المجتمع وتطور المهارات.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold">روابط سريعة</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="#about" className="hover:text-brand">من نحن</a></li>
            <li><a href="#events" className="hover:text-brand">الفعاليات</a></li>
            <li><a href="#workshops" className="hover:text-brand">الورش</a></li>
            <li><a href="#gallery" className="hover:text-brand">المعرض</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold">تواصل معنا</h4>
          <a href="mailto:info@bmepioneers.org" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-brand">
            <Mail className="h-4 w-4" />
            info@bmepioneers.org
          </a>
          <div className="mt-5 flex gap-2">
            {[Instagram, Twitter, Linkedin, Facebook].map((Icon, i) => (
              <a key={i} href="#" aria-label="رابط تواصل اجتماعي" className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-brand hover:text-brand">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} رابطة رواد الهندسة الطبية الحياتية. جميع الحقوق محفوظة.</p>
          <p>صُمم بشغف لخدمة طلاب الهندسة الطبية.</p>
        </div>
      </div>
    </footer>
  );
}
