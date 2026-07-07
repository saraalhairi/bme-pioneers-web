import { useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export function AvatarPicker({
  userId,
  avatarUrl,
  fullName,
  onUploaded,
}: {
  userId: string;
  avatarUrl?: string | null;
  fullName?: string | null;
  onUploaded: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const initial = (fullName || "؟").trim().charAt(0);

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${userId}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (upErr) throw upErr;
      const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 60 * 60 * 24 * 365);
      const url = signed?.signedUrl || "";
      await supabase.from("profiles").update({ avatar_url: url }).eq("id", userId);
      onUploaded(url);
    } catch (e) {
      setErr("تعذّر رفع الصورة. حاول مرة أخرى.");
      console.error(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-4 border-card bg-[color:var(--brand-soft)] shadow-card">
          {avatarUrl ? (
            <img src={avatarUrl} alt="الصورة الشخصية" className="h-full w-full object-cover" />
          ) : (
            <span className="text-3xl font-extrabold text-brand">{initial}</span>
          )}
        </div>
        <label
          className="absolute -bottom-1 -left-1 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full brand-gradient text-brand-foreground shadow-soft"
          aria-label="تغيير الصورة الشخصية"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          <input type="file" accept="image/*" className="hidden" onChange={onChange} disabled={busy} />
        </label>
      </div>
      {err ? <p className="text-xs text-red-600">{err}</p> : null}
    </div>
  );
}
