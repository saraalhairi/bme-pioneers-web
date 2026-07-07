import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, LogIn, UserPlus, Mail, Instagram, Facebook, Linkedin, Twitter, LayoutDashboard, LogOut } from "lucide-react";
import logo from "@/assets/bme-pioneers-logo.jpg.asset.json";
import { useAuth } from "@/hooks/useAuth";

export function SiteHeader() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const handleSignOut = async () => { await signOut(); navigate({ to: "/" }); };

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo.url} alt="شعار رابطة رواد BME" className="h-10 w-10 rounded-lg object-contain" />
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-sm font-extrabold">
              <span className="text-brand">رواد</span>
              <span className="text-[color:var(--accent2)]"> BME</span>
            </span>
            <span className="text-[11px] font-semibold text-[color:var(--accent2)]">هندسة الطب الحياتي</span>
          </div>
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground lg:flex">
          <Link to="/" className="transition hover:text-brand">الرئيسية</Link>
          {user && <Link to="/dashboard" className="transition hover:text-brand">لوحتي</Link>}
          <Link to="/gallery" className="transition hover:text-brand">المعرض</Link>
          <Link to="/join" className="transition hover:text-brand">انضم إلينا</Link>
        </nav>
        <div className="flex items-center gap-2">
          <button aria-label="الإشعارات" className="relative grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-brand">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[color:var(--accent2)]" />
          </button>
          {user ? (
            <>
              <Link to="/dashboard" className="hidden items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand sm:inline-flex">
                <LayoutDashboard className="h-4 w-4" />
                لوحتي
              </Link>
              <button onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-brand-foreground shadow-soft transition hover:opacity-95">
                <LogOut className="h-4 w-4" />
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

export function SiteFooter() {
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
            <li><Link to="/" className="hover:text-brand">الرئيسية</Link></li>
            <li><Link to="/join" className="hover:text-brand">انضم إلينا</Link></li>
            <li><Link to="/login" className="hover:text-brand">تسجيل الدخول</Link></li>
            <li><Link to="/signup" className="hover:text-brand">إنشاء حساب</Link></li>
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

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
