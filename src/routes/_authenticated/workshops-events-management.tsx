import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { DashCard, EmptyHint } from "@/components/site/DashCard";
import { useAuth } from "@/hooks/useAuth";
import {
  archiveEvent,
  archiveWorkshop,
  createEvent,
  createWorkshop,
  duplicateEvent,
  duplicateWorkshop,
  formatDemoDate,
  getEvents,
  getItemStatus,
  getWorkshopParticipants,
  getWorkshops,
  hasWorkshopManagementAccess,
  parseItemDateTime,
  type EventItem,
  type WorkshopItem,
} from "@/lib/workshops-events-demo";
import { Archive, CalendarDays, Clock3, Copy, Download, MapPin, PlusCircle, Search, Sparkles, UserRound, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workshops-events-management")({
  head: () => ({
    meta: [
      { title: "إدارة الورش والفعاليات | رابطة رواد BME" },
      { name: "description", content: "إدارة الورش والفعاليات بشكل تجريبي." },
    ],
  }),
  component: WorkshopsEventsManagementPage,
});

type ManagementView = "overview" | "create-workshop" | "create-event";
type ItemFilter = "all" | "upcoming" | "finished" | "today" | "week" | "month";
type ItemKind = "workshop" | "event";

function WorkshopsEventsManagementPage() {
  const { role } = useAuth();
  const [view, setView] = useState<ManagementView>("overview");
  const [workshops, setWorkshops] = useState<WorkshopItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<ItemFilter>("all");

  const canManage = hasWorkshopManagementAccess(role);

  useEffect(() => {
    setWorkshops(getWorkshops());
    setEvents(getEvents());
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const refreshLists = () => {
    setWorkshops(getWorkshops());
    setEvents(getEvents());
  };

  const stats = useMemo(() => {
    const allItems = [...workshops.filter((item) => !item.archived), ...events.filter((item) => !item.archived)];
    const upcomingCount = allItems.filter((item) => getItemStatus(item) === "قادم").length;
    const finishedCount = allItems.filter((item) => getItemStatus(item) === "منتهي").length;
    return {
      totalWorkshops: workshops.filter((item) => !item.archived).length,
      totalEvents: events.filter((item) => !item.archived).length,
      upcoming: upcomingCount,
      finished: finishedCount,
    };
  }, [workshops, events]);

  const filteredWorkshops = useMemo(() => {
    return workshops.filter((item) => {
      if (item.archived) return false;
      const matchesSearch = [item.title, item.location, item.organizer, item.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));
      if (!matchesSearch) return false;
      return matchesFilter(item, filter);
    });
  }, [workshops, searchTerm, filter]);

  const filteredEvents = useMemo(() => {
    return events.filter((item) => {
      if (item.archived) return false;
      const matchesSearch = [item.title, item.location, item.organizer, item.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));
      if (!matchesSearch) return false;
      return matchesFilter(item, filter);
    });
  }, [events, searchTerm, filter]);

  const archivedWorkshops = useMemo(() => workshops.filter((item) => item.archived && matchesSearch(item, searchTerm)), [workshops, searchTerm]);
  const archivedEvents = useMemo(() => events.filter((item) => item.archived && matchesSearch(item, searchTerm)), [events, searchTerm]);

  const handleDuplicate = (itemType: ItemKind, itemId: string) => {
    if (itemType === "workshop") {
      duplicateWorkshop(itemId);
      refreshLists();
      setNotice("تم نسخ الورشة بنجاح.");
      return;
    }

    duplicateEvent(itemId);
    refreshLists();
    setNotice("تم نسخ الفعالية بنجاح.");
  };

  const handleArchive = (itemType: ItemKind, itemId: string) => {
    if (itemType === "workshop") {
      archiveWorkshop(itemId);
      refreshLists();
      setNotice("تم أرشفة الورشة بنجاح.");
      return;
    }

    archiveEvent(itemId);
    refreshLists();
    setNotice("تم أرشفة الفعالية بنجاح.");
  };

  const handleExportParticipants = (itemType: ItemKind, itemId: string, title: string, format: "excel" | "pdf") => {
    const participants = itemType === "workshop" ? getWorkshopParticipants(itemId) : [];

    if (format === "excel") {
      const rows = participants.map((participant) => [participant.studentName, participant.memberId, participant.membershipType]);
      const csvContent = ["الاسم,الرقم,العضوية", ...rows.map((row) => row.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${title.replace(/\s+/g, "-")}-${itemType}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setNotice("تم تصدير المشاركين إلى Excel بنجاح.");
      return;
    }

    const html = `
      <html>
        <head><title>${title}</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:24px;direction:rtl;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #ddd;padding:8px;text-align:right;} th{background:#f5f5f5;}</style></head>
        <body>
          <h2>${title}</h2>
          <p>إجمالي المشاركين: ${participants.length}</p>
          <table>
            <thead><tr><th>الاسم</th><th>الرقم</th><th>العضوية</th></tr></thead>
            <tbody>${participants.map((participant) => `<tr><td>${participant.studentName}</td><td>${participant.memberId}</td><td>${participant.membershipType}</td></tr>`).join("")}</tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      setNotice("تعذر فتح نافذة الطباعة.");
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    setNotice("تم تجهيز ملف PDF للطباعة بنجاح.");
  };

  if (!canManage) {
    return (
      <PageShell>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <DashCard title="إدارة الورش والفعاليات" icon={Users}>
            <div className="space-y-4 text-right">
              <p className="text-sm leading-relaxed text-muted-foreground">لا توجد صلاحية للوصول إلى هذه الصفحة في هذا الحساب حالياً.</p>
              <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-semibold text-brand-foreground shadow-soft">
                <Sparkles className="h-4 w-4" />
                العودة إلى لوحة التحكم
              </Link>
            </div>
          </DashCard>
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
                <Sparkles className="h-3.5 w-3.5" />
                إدارة المحتوى
              </span>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">إدارة الورش والفعاليات</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-95">إنشاء وإدارة الورش والفعاليات مع العرض الفوري داخل القائمة.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setView("create-workshop")} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25">
                <PlusCircle className="h-4 w-4" />
                إنشاء ورشة
              </button>
              <button onClick={() => setView("create-event")} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/25">
                <PlusCircle className="h-4 w-4" />
                إنشاء فعالية
              </button>
            </div>
          </div>
        </div>

        {notice ? <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</div> : null}

        {view === "overview" ? (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-4">
              <StatCard title="إجمالي الورش" value={stats.totalWorkshops} />
              <StatCard title="إجمالي الفعاليات" value={stats.totalEvents} />
              <StatCard title="القادمة" value={stats.upcoming} />
              <StatCard title="المنتهية" value={stats.finished} />
            </div>

            <div className="mt-6 rounded-3xl border bg-card p-4 shadow-card">
              <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
                <label className="space-y-2 text-sm font-semibold text-foreground">
                  البحث
                  <div className="relative">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="البحث بالاسم أو التاريخ أو المكان أو المسؤول" className="h-11 w-full rounded-2xl border border-border bg-background pr-10 pl-4 outline-none" />
                  </div>
                </label>
                <label className="space-y-2 text-sm font-semibold text-foreground">
                  الفلاتر
                  <select value={filter} onChange={(event) => setFilter(event.target.value as ItemFilter)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none">
                    <option value="all">الكل</option>
                    <option value="upcoming">القادمة</option>
                    <option value="finished">المنتهية</option>
                    <option value="today">اليوم</option>
                    <option value="week">هذا الأسبوع</option>
                    <option value="month">هذا الشهر</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              <DashCard title="الورش" icon={CalendarDays}>
                <div className="space-y-3">
                  {filteredWorkshops.length === 0 ? (
                    <EmptyHint>لا توجد ورش مطابقة حالياً.</EmptyHint>
                  ) : (
                    filteredWorkshops.map((workshop) => (
                      <ItemCard
                        key={workshop.id}
                        itemType="workshop"
                        item={workshop}
                        onDuplicate={() => handleDuplicate("workshop", workshop.id)}
                        onArchive={() => handleArchive("workshop", workshop.id)}
                        onExportExcel={() => handleExportParticipants("workshop", workshop.id, workshop.title, "excel")}
                        onExportPdf={() => handleExportParticipants("workshop", workshop.id, workshop.title, "pdf")}
                      />
                    ))
                  )}
                </div>
              </DashCard>

              <DashCard title="الفعاليات" icon={CalendarDays}>
                <div className="space-y-3">
                  {filteredEvents.length === 0 ? (
                    <EmptyHint>لا توجد فعاليات مطابقة حالياً.</EmptyHint>
                  ) : (
                    filteredEvents.map((event) => (
                      <ItemCard
                        key={event.id}
                        itemType="event"
                        item={event}
                        onDuplicate={() => handleDuplicate("event", event.id)}
                        onArchive={() => handleArchive("event", event.id)}
                        onExportExcel={() => handleExportParticipants("event", event.id, event.title, "excel")}
                        onExportPdf={() => handleExportParticipants("event", event.id, event.title, "pdf")}
                      />
                    ))
                  )}
                </div>
              </DashCard>
            </div>

            {(archivedWorkshops.length > 0 || archivedEvents.length > 0) ? (
              <div className="mt-8 rounded-3xl border bg-card p-6 shadow-card">
                <div className="flex items-center gap-2">
                  <Archive className="h-5 w-5 text-muted-foreground" />
                  <h2 className="text-xl font-extrabold">الأرشيف</h2>
                </div>
                <div className="mt-4 grid gap-6 xl:grid-cols-2">
                  <div className="space-y-3">
                    {archivedWorkshops.length === 0 ? <p className="text-sm text-muted-foreground">لا توجد ورش مؤرشفة.</p> : archivedWorkshops.map((workshop) => <ArchiveItemCard key={workshop.id} itemType="workshop" item={workshop} />)}
                  </div>
                  <div className="space-y-3">
                    {archivedEvents.length === 0 ? <p className="text-sm text-muted-foreground">لا توجد فعاليات مؤرشفة.</p> : archivedEvents.map((event) => <ArchiveItemCard key={event.id} itemType="event" item={event} />)}
                  </div>
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {view === "create-workshop" ? <CreateWorkshopForm onSaved={() => { refreshLists(); setView("overview"); setNotice("تم إنشاء الورشة بنجاح."); }} onCancel={() => setView("overview")} /> : null}

        {view === "create-event" ? <CreateEventForm onSaved={() => { refreshLists(); setView("overview"); setNotice("تم إنشاء الفعالية بنجاح."); }} onCancel={() => setView("overview")} /> : null}
      </div>
    </PageShell>
  );
}

function matchesSearch(item: WorkshopItem | EventItem, searchTerm: string) {
  const haystack = [item.title, item.location, item.organizer, item.description, item.date, item.time].filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(searchTerm.toLowerCase());
}

function matchesFilter(item: WorkshopItem | EventItem, filter: ItemFilter) {
  const status = getItemStatus(item);
  if (filter === "all") return true;
  if (filter === "upcoming") return status === "قادم";
  if (filter === "finished") return status === "منتهي";

  const itemDateTime = parseItemDateTime(item.date, item.time);
  if (!itemDateTime) return false;

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const endOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());

  if (filter === "today") return itemDateTime >= startOfToday && itemDateTime < endOfToday;
  if (filter === "week") return itemDateTime >= startOfToday && itemDateTime < endOfWeek;
  if (filter === "month") return itemDateTime >= startOfToday && itemDateTime < endOfMonth;
  return true;
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-3xl border bg-card p-4 shadow-card">
      <p className="text-sm font-semibold text-muted-foreground">{title}</p>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
    </div>
  );
}

function ItemCard({
  item,
  itemType,
  onDuplicate,
  onArchive,
  onExportExcel,
  onExportPdf,
}: {
  item: WorkshopItem | EventItem;
  itemType: ItemKind;
  onDuplicate: () => void;
  onArchive: () => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}) {
  const status = getItemStatus(item);
  const maxParticipants = Number(item.maxParticipants);
  const registered = item.registeredCount;
  const remaining = Number.isFinite(maxParticipants) && maxParticipants > 0 ? maxParticipants - registered : null;
  const isFull = remaining !== null && remaining <= 0;

  return (
    <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="h-14 w-14 rounded-xl object-cover" /> : <div className="grid h-14 w-14 place-items-center rounded-xl bg-muted text-muted-foreground">IMG</div>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold">{item.title}</h3>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{status}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{formatDemoDate(item.date)} • {item.time || "—"}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1"><MapPin className="h-3 w-3" />{item.location || "—"}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1"><UserRound className="h-3 w-3" />{item.organizer || "—"}</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-muted-foreground">{item.stars} نجمة</div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-background/80 p-3">
          <p className="text-[11px] font-semibold text-muted-foreground">الحد الأقصى</p>
          <p className="mt-1 text-sm font-semibold">{item.maxParticipants || "غير محدد"}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-background/80 p-3">
          <p className="text-[11px] font-semibold text-muted-foreground">عدد المسجلين</p>
          <p className="mt-1 text-sm font-semibold">{registered}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-background/80 p-3">
          <p className="text-[11px] font-semibold text-muted-foreground">المقاعد المتبقية</p>
          <p className="mt-1 text-sm font-semibold">{remaining === null ? "—" : remaining}</p>
        </div>
      </div>

      {isFull ? <div className="mt-3 text-sm font-semibold text-amber-700">اكتمل العدد</div> : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={onDuplicate} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-semibold text-muted-foreground"><Copy className="h-4 w-4" />نسخ</button>
        <button onClick={onExportExcel} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-semibold text-muted-foreground"><Download className="h-4 w-4" />Excel</button>
        <button onClick={onExportPdf} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-semibold text-muted-foreground"><Download className="h-4 w-4" />PDF</button>
        {status === "منتهي" && !item.archived ? <button onClick={onArchive} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-semibold text-muted-foreground"><Archive className="h-4 w-4" />أرشفة</button> : null}
      </div>
    </div>
  );
}

function ArchiveItemCard({ item, itemType }: { item: WorkshopItem | EventItem; itemType: ItemKind }) {
  return (
    <div className="rounded-2xl border bg-background/70 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="h-12 w-12 rounded-xl object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-xl bg-muted text-muted-foreground">IMG</div>}
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold">{item.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{formatDemoDate(item.date)} • {item.location}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1"><Clock3 className="h-3 w-3" />{item.time || "—"}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1"><UserRound className="h-3 w-3" />{item.organizer || "—"}</span>
      </div>
    </div>
  );
}

function CreateWorkshopForm({ onSaved, onCancel }: { onSaved: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [stars, setStars] = useState("5");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [requiresRegistration, setRequiresRegistration] = useState(true);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    createWorkshop({
      title,
      description,
      imageUrl: imageUrl || null,
      date,
      time,
      location,
      stars: Number(stars || 0),
      maxParticipants,
      requiresRegistration,
      organizer: "فريق الإدارة",
      registeredCount: 0,
      archived: false,
      cancelled: false,
    });
    onSaved();
  };

  return (
    <div className="mt-6 rounded-3xl border bg-card p-6 shadow-card">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">إنشاء ورشة</h2>
        <button onClick={onCancel} className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground">إلغاء</button>
      </div>
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          اسم الورشة
          <input required value={title} onChange={(event) => setTitle(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          صورة الورشة
          <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="رابط الصورة" className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground md:col-span-2">
          وصف الورشة
          <textarea required value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-28 w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          المسؤول
          <input value={organizer} onChange={(event) => setOrganizer(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          تاريخ الورشة
          <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          وقت الورشة
          <input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          مكان الورشة
          <input required value={location} onChange={(event) => setLocation(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          عدد النجوم
          <input required type="number" min="1" value={stars} onChange={(event) => setStars(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          الحد الأقصى للمشاركين (اختياري)
          <input value={maxParticipants} onChange={(event) => setMaxParticipants(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground">
          <input type="checkbox" checked={requiresRegistration} onChange={(event) => setRequiresRegistration(event.target.checked)} />
          هل يحتاج تسجيل؟
        </label>
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" className="inline-flex items-center gap-2 rounded-full brand-gradient px-5 py-2.5 text-sm font-semibold text-brand-foreground shadow-soft">
            <PlusCircle className="h-4 w-4" />
            إنشاء
          </button>
        </div>
      </form>
    </div>
  );
}

function CreateEventForm({ onSaved, onCancel }: { onSaved: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [stars, setStars] = useState("5");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [requiresRegistration, setRequiresRegistration] = useState(true);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    createEvent({
      title,
      description,
      imageUrl: imageUrl || null,
      date,
      time,
      location,
      stars: Number(stars || 0),
      maxParticipants,
      requiresRegistration,
      organizer: "فريق الإدارة",
      registeredCount: 0,
      archived: false,
      cancelled: false,
    });
    onSaved();
  };

  return (
    <div className="mt-6 rounded-3xl border bg-card p-6 shadow-card">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">إنشاء فعالية</h2>
        <button onClick={onCancel} className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground">إلغاء</button>
      </div>
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          اسم الفعالية
          <input required value={title} onChange={(event) => setTitle(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          صورة الفعالية
          <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground md:col-span-2">
          وصف الفعالية
          <textarea required value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-28 w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          المسؤول
          <input value={organizer} onChange={(event) => setOrganizer(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          التاريخ
          <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          الوقت
          <input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          المكان
          <input required value={location} onChange={(event) => setLocation(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          عدد النجوم
          <input required type="number" min="1" value={stars} onChange={(event) => setStars(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="space-y-2 text-sm font-semibold text-foreground">
          الحد الأقصى للمشاركين (اختياري)
          <input value={maxParticipants} onChange={(event) => setMaxParticipants(event.target.value)} className="h-11 w-full rounded-2xl border border-border bg-background px-4 outline-none" />
        </label>
        <label className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground">
          <input type="checkbox" checked={requiresRegistration} onChange={(event) => setRequiresRegistration(event.target.checked)} />
          هل يحتاج تسجيل؟
        </label>
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" className="inline-flex items-center gap-2 rounded-full brand-gradient px-5 py-2.5 text-sm font-semibold text-brand-foreground shadow-soft">
            <PlusCircle className="h-4 w-4" />
            إنشاء
          </button>
        </div>
      </form>
    </div>
  );
}
