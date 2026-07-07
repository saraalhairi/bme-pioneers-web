import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/site/PageShell";
import { useAuth } from "@/hooks/useAuth";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Image as ImageIcon,
  Lock,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  PencilLine,
  Film,
  CircleSlash,
} from "lucide-react";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [{ title: "المعرض | رابطة رواد BME" }, { name: "description", content: "معرض الصور والفيديوهات لرابطة رواد BME." }],
  }),
  component: GalleryPage,
});

type GalleryMediaType = "image" | "video";

type GalleryMedia = {
  id: string;
  type: GalleryMediaType;
  name: string;
  url: string;
  uploadedAt: string;
};

type GalleryAlbum = {
  id: string;
  title: string;
  description: string;
  coverUrl: string | null;
  createdAt: string;
  assignedAdminName: string | null;
  media: GalleryMedia[];
};

type AlbumFormState = {
  title: string;
  description: string;
  coverUrl: string | null;
  assignedAdminName: string;
};

const STORAGE_KEY = "bme-gallery-state-v1";

function formatArDate(value?: string | null) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(value));
  } catch {
    return value;
  }
}

function buildId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function readGalleryState(): GalleryAlbum[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GalleryAlbum[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGalleryState(albums: GalleryAlbum[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(albums));
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("فشل قراءة الملف"));
    reader.readAsDataURL(file);
  });
}

function GalleryPage() {
  const { role, profile, user } = useAuth();
  const canManage = role === "leader" || role === "admin";
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [search, setSearch] = useState("");
  const [sortMode, setSortMode] = useState<"newest" | "oldest" | "name">("newest");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [viewerMedia, setViewerMedia] = useState<GalleryMedia | null>(null);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [albumForm, setAlbumForm] = useState<AlbumFormState>({
    title: "",
    description: "",
    coverUrl: null,
    assignedAdminName: "",
  });

  useEffect(() => {
    setAlbums(readGalleryState());
  }, []);

  useEffect(() => {
    saveGalleryState(albums);
  }, [albums]);

  useEffect(() => {
    if (!selectedAlbumId && albums.length > 0) {
      setSelectedAlbumId(albums[0].id);
    }
    if (selectedAlbumId && !albums.some((album) => album.id === selectedAlbumId)) {
      setSelectedAlbumId(albums[0]?.id ?? null);
    }
  }, [albums, selectedAlbumId]);

  const filteredAlbums = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const matched = albums.filter((album) => album.title.toLowerCase().includes(normalizedSearch));
    const sorted = [...matched];

    if (sortMode === "name") {
      sorted.sort((a, b) => a.title.localeCompare(b.title, "ar"));
    } else if (sortMode === "oldest") {
      sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return sorted;
  }, [albums, search, sortMode]);

  const selectedAlbum = albums.find((album) => album.id === selectedAlbumId) ?? null;
  const stats = useMemo(() => {
    const imageCount = albums.reduce((total, album) => total + album.media.filter((item) => item.type === "image").length, 0);
    const videoCount = albums.reduce((total, album) => total + album.media.filter((item) => item.type === "video").length, 0);
    return { albums: albums.length, images: imageCount, videos: videoCount };
  }, [albums]);

  const openComposer = (album?: GalleryAlbum) => {
    if (album) {
      setEditingAlbumId(album.id);
      setAlbumForm({
        title: album.title,
        description: album.description,
        coverUrl: album.coverUrl,
        assignedAdminName: album.assignedAdminName ?? "",
      });
    } else {
      setEditingAlbumId(null);
      setAlbumForm({ title: "", description: "", coverUrl: null, assignedAdminName: "" });
    }
    setIsComposerOpen(true);
  };

  const closeComposer = () => {
    setIsComposerOpen(false);
    setEditingAlbumId(null);
  };

  const submitAlbum = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!albumForm.title.trim()) return;

    if (editingAlbumId) {
      setAlbums((current) =>
        current.map((album) =>
          album.id === editingAlbumId
            ? {
                ...album,
                title: albumForm.title.trim(),
                description: albumForm.description.trim(),
                coverUrl: albumForm.coverUrl ?? album.coverUrl,
                assignedAdminName: albumForm.assignedAdminName.trim() || null,
              }
            : album,
        ),
      );
    } else {
      const creatorName = profile?.full_name || user?.email || "المستخدم الحالي";
      const newAlbum: GalleryAlbum = {
        id: buildId(),
        title: albumForm.title.trim(),
        description: albumForm.description.trim(),
        coverUrl: albumForm.coverUrl,
        createdAt: new Date().toISOString(),
        assignedAdminName: albumForm.assignedAdminName.trim() || null,
        media: [],
      };

      setAlbums((current) => [newAlbum, ...current]);
      setSelectedAlbumId(newAlbum.id);
      if (!albumForm.assignedAdminName.trim()) {
        console.info(`المسؤول الافتراضي للألبوم ${newAlbum.title} هو ${creatorName}`);
      }
    }

    closeComposer();
  };

  const handleCoverFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const nextCover = await readFileAsDataUrl(file);
    setAlbumForm((current) => ({ ...current, coverUrl: nextCover }));
  };

  const handleMediaUpload = async (type: GalleryMediaType, files: FileList | null) => {
    if (!selectedAlbumId || !files?.length) return;
    const parsedItems = await Promise.all(
      Array.from(files).map(async (file) => ({
        id: buildId(),
        type,
        name: file.name,
        url: await readFileAsDataUrl(file),
        uploadedAt: new Date().toISOString(),
      })),
    );

    setAlbums((current) =>
      current.map((album) =>
        album.id === selectedAlbumId
          ? { ...album, media: [...parsedItems, ...album.media] }
          : album,
      ),
    );
  };

  const removeAlbum = (albumId: string) => {
    setAlbums((current) => current.filter((album) => album.id !== albumId));
    if (selectedAlbumId === albumId) {
      setSelectedAlbumId(null);
    }
  };

  const removeMedia = (mediaId: string) => {
    if (!selectedAlbumId) return;
    setAlbums((current) =>
      current.map((album) =>
        album.id === selectedAlbumId
          ? { ...album, media: album.media.filter((item) => item.id !== mediaId) }
          : album,
      ),
    );
  };

  const openViewer = (media: GalleryMedia, index: number) => {
    setViewerMedia(media);
    setViewerIndex(index);
  };

  const moveViewer = (direction: "next" | "prev") => {
    if (!selectedAlbum || !viewerMedia) return;
    const items = selectedAlbum.media.filter((item) => item.type === "image");
    const currentIndex = items.findIndex((item) => item.id === viewerMedia.id);
    if (currentIndex === -1) return;
    const targetIndex = direction === "next" ? (currentIndex + 1) % items.length : (currentIndex - 1 + items.length) % items.length;
    setViewerMedia(items[targetIndex]);
    setViewerIndex(targetIndex);
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-card p-6 shadow-soft sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-brand">المعرض</p>
            <h1 className="mt-2 text-3xl font-extrabold">معرض الصور والفيديوهات</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              استعرض الألبومات، وشارك الصور والفيديوهات، وادير المحتوى من مكان واحد.
            </p>
          </div>
          {canManage && (
            <button
              onClick={() => openComposer()}
              className="inline-flex items-center justify-center gap-2 rounded-full brand-gradient px-5 py-3 text-sm font-semibold text-brand-foreground shadow-soft"
            >
              <Plus className="h-4 w-4" />
              إنشاء ألبوم
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border bg-card p-4 shadow-card">
            <p className="text-sm text-muted-foreground">عدد الألبومات</p>
            <p className="mt-2 text-2xl font-extrabold">{stats.albums}</p>
          </div>
          <div className="rounded-2xl border bg-card p-4 shadow-card">
            <p className="text-sm text-muted-foreground">عدد الصور</p>
            <p className="mt-2 text-2xl font-extrabold">{stats.images}</p>
          </div>
          <div className="rounded-2xl border bg-card p-4 shadow-card">
            <p className="text-sm text-muted-foreground">عدد الفيديوهات</p>
            <p className="mt-2 text-2xl font-extrabold">{stats.videos}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-border/60 bg-card p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
          <label className="flex flex-1 items-center gap-2 rounded-2xl border border-border bg-background px-3 py-3 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث باسم الألبوم"
              className="w-full border-0 bg-transparent outline-none"
            />
          </label>
          <label className="flex items-center gap-2 rounded-2xl border border-border bg-background px-3 py-3 text-sm text-muted-foreground">
            <CircleSlash className="h-4 w-4" />
            <select
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as "newest" | "oldest" | "name")}
              className="rounded-lg border-0 bg-transparent outline-none"
            >
              <option value="newest">الأحدث</option>
              <option value="oldest">الأقدم</option>
              <option value="name">الاسم</option>
            </select>
          </label>
        </div>

        {albums.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed bg-card p-10 text-center shadow-soft">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--brand-soft)] text-brand">
              <Camera className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-extrabold">لا توجد ألبومات بعد</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              أنشئ أول ألبوم لبدء تنظيم صورك ومقاطعك داخل المعرض.
            </p>
            {canManage && (
              <button
                onClick={() => openComposer()}
                className="mt-6 inline-flex items-center gap-2 rounded-full brand-gradient px-5 py-3 text-sm font-semibold text-brand-foreground"
              >
                <Plus className="h-4 w-4" />
                إنشاء ألبوم
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
            <div className="space-y-4">
              {filteredAlbums.map((album) => {
                const imageCount = album.media.filter((item) => item.type === "image").length;
                const videoCount = album.media.filter((item) => item.type === "video").length;
                const isSelected = album.id === selectedAlbumId;
                return (
                  <div key={album.id} className={`rounded-3xl border bg-card p-4 shadow-card ${isSelected ? "border-brand" : "border-border/60"}`}>
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="h-28 w-full overflow-hidden rounded-2xl bg-muted sm:w-36">
                        {album.coverUrl ? (
                          <img src={album.coverUrl} alt={album.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-muted-foreground">
                            <ImageIcon className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <h3 className="text-lg font-extrabold">{album.title}</h3>
                          <p className="mt-2 text-sm text-muted-foreground">{album.description || "لا يوجد وصف"}</p>
                          <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span className="rounded-full bg-muted px-2.5 py-1">{formatArDate(album.createdAt)}</span>
                            <span className="rounded-full bg-muted px-2.5 py-1">{imageCount} صورة</span>
                            <span className="rounded-full bg-muted px-2.5 py-1">{videoCount} فيديو</span>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button onClick={() => setSelectedAlbumId(album.id)} className="rounded-full border border-border bg-background px-3 py-2 text-sm font-semibold">فتح</button>
                          {canManage && (
                            <>
                              <button onClick={() => openComposer(album)} className="rounded-full border border-border bg-background px-3 py-2 text-sm font-semibold">
                                تعديل
                              </button>
                              <button onClick={() => removeAlbum(album.id)} className="rounded-full border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive">
                                حذف
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-card">
              {selectedAlbum ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-brand">تفاصيل الألبوم</p>
                      <h2 className="mt-1 text-2xl font-extrabold">{selectedAlbum.title}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{selectedAlbum.description || "لا يوجد وصف للألبوم."}</p>
                    </div>
                    {canManage && (
                      <button onClick={() => openComposer(selectedAlbum)} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-sm font-semibold">
                        <PencilLine className="h-4 w-4" />
                        تعديل الألبوم
                      </button>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 rounded-2xl bg-background p-4 text-sm text-muted-foreground">
                    <p>تاريخ الإنشاء: {formatArDate(selectedAlbum.createdAt)}</p>
                    <p>المسؤول: {selectedAlbum.assignedAdminName || "المُنشئ"}</p>
                    <p>عدد الصور: {selectedAlbum.media.filter((item) => item.type === "image").length}</p>
                    <p>عدد الفيديوهات: {selectedAlbum.media.filter((item) => item.type === "video").length}</p>
                  </div>

                  {canManage && (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background px-3 py-3 text-sm font-semibold text-brand">
                        <Upload className="h-4 w-4" />
                        رفع صور
                        <input type="file" accept="image/*" multiple className="hidden" onChange={(event) => handleMediaUpload("image", event.target.files)} />
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-background px-3 py-3 text-sm font-semibold text-brand">
                        <Clapperboard className="h-4 w-4" />
                        رفع فيديو
                        <input type="file" accept="video/*" multiple className="hidden" onChange={(event) => handleMediaUpload("video", event.target.files)} />
                      </label>
                    </div>
                  )}

                  {selectedAlbum.media.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed bg-background p-8 text-center text-sm text-muted-foreground">
                      لا توجد صور أو فيديوهات في هذا الألبوم بعد.
                    </div>
                  ) : (
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {selectedAlbum.media.map((item, index) => (
                        <div key={item.id} className="overflow-hidden rounded-2xl border bg-background">
                          {item.type === "image" ? (
                            <img src={item.url} alt={item.name} className="h-36 w-full object-cover" />
                          ) : (
                            <video src={item.url} controls className="h-36 w-full bg-black object-cover" />
                          )}
                          <div className="p-3">
                            <p className="truncate text-sm font-semibold">{item.name}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{formatArDate(item.uploadedAt)}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {item.type === "image" ? (
                                <button onClick={() => openViewer(item, index)} className="rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold">
                                  عرض
                                </button>
                              ) : (
                                <a href={item.url} target="_blank" rel="noreferrer" className="rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold">
                                  تشغيل
                                </a>
                              )}
                              {canManage && (
                                <button onClick={() => removeMedia(item.id)} className="rounded-full border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">
                                  حذف
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex h-full min-h-[240px] items-center justify-center rounded-2xl border border-dashed bg-background text-sm text-muted-foreground">
                  اختر ألبوماً لعرض تفاصيله.
                </div>
              )}
            </div>
          </div>
        )}

        {isComposerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
            <div className="w-full max-w-2xl rounded-3xl border border-border/60 bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-brand">{editingAlbumId ? "تعديل الألبوم" : "إنشاء ألبوم"}</p>
                  <h3 className="text-xl font-extrabold">{editingAlbumId ? "تحديث معلومات الألبوم" : "أضف ألبوماً جديداً"}</h3>
                </div>
                <button onClick={closeComposer} className="rounded-full border border-border bg-background p-2">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form className="mt-6 space-y-4" onSubmit={submitAlbum}>
                <label className="block text-sm font-semibold">
                  اسم الألبوم
                  <input value={albumForm.title} onChange={(event) => setAlbumForm((current) => ({ ...current, title: event.target.value }))} required className="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none" placeholder="مثال: رحلة الفريق" />
                </label>
                <label className="block text-sm font-semibold">
                  وصف الألبوم
                  <textarea value={albumForm.description} onChange={(event) => setAlbumForm((current) => ({ ...current, description: event.target.value }))} className="mt-2 min-h-24 w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none" placeholder="أضف وصفاً مختصراً" />
                </label>
                <label className="block text-sm font-semibold">
                  صورة الغلاف
                  <input type="file" accept="image/*" onChange={handleCoverFile} className="mt-2 w-full rounded-2xl border border-dashed border-border bg-background px-4 py-3" />
                </label>
                {albumForm.coverUrl && (
                  <div className="overflow-hidden rounded-2xl border border-border bg-background">
                    <img src={albumForm.coverUrl} alt="معاينة الغلاف" className="h-48 w-full object-cover" />
                  </div>
                )}
                <label className="block text-sm font-semibold">
                  مسؤول آخر (اختياري)
                  <input value={albumForm.assignedAdminName} onChange={(event) => setAlbumForm((current) => ({ ...current, assignedAdminName: event.target.value }))} className="mt-2 w-full rounded-2xl border border-border bg-background px-4 py-3 outline-none" placeholder="اسم المسؤول المعتمد" />
                </label>
                <p className="text-xs text-muted-foreground">
                  إذا لم يتم اختيار مسؤول آخر، يصبح المسؤول هو من أنشأ الألبوم.
                </p>
                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button type="button" onClick={closeComposer} className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold">
                    إلغاء
                  </button>
                  <button type="submit" className="rounded-full brand-gradient px-5 py-2 text-sm font-semibold text-brand-foreground">
                    {editingAlbumId ? "حفظ التعديلات" : "إنشاء الألبوم"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewerMedia && selectedAlbum && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4">
            <div className="relative w-full max-w-5xl rounded-3xl bg-background p-3 shadow-soft">
              <button onClick={() => setViewerMedia(null)} className="absolute left-3 top-3 z-10 rounded-full bg-black/50 p-2 text-white">
                <X className="h-5 w-5" />
              </button>
              <div className="overflow-hidden rounded-2xl">
                <img src={viewerMedia.url} alt={viewerMedia.name} className="max-h-[75vh] w-full object-contain" />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 px-2 pb-2">
                <div>
                  <p className="text-sm font-semibold">{viewerMedia.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedAlbum.title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => moveViewer("prev")} className="rounded-full border border-border bg-background px-3 py-2 text-sm font-semibold">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button onClick={() => moveViewer("next")} className="rounded-full border border-border bg-background px-3 py-2 text-sm font-semibold">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!canManage && (
          <div className="mt-8 rounded-3xl border border-border/60 bg-card p-5 text-sm text-muted-foreground shadow-card">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              يمكنك تصفح المعرض فقط. يمكن للقيادة أو المسؤولين المعتمدين إدارة الألبومات والمحتوى.
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}
