import logo from "@/assets/bme-pioneers-logo.jpg.asset.json";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { QrCodeDisplay } from "./QrCodeDisplay";

type Status = "سارية" | "منتهية" | "بانتظار التجديد";

export function MembershipCard({
  tier,
  name,
  memberId,
  university,
  stage,
  validUntil = "ديسمبر ٢٠٢٦",
  status = "سارية",
  showQr = true,
}: {
  tier: "طلابية" | "أساسية";
  name: string;
  memberId: string;
  university?: string | null;
  stage?: string | null;
  validUntil?: string;
  status?: Status;
  showQr?: boolean;
}) {
  const statusColor =
    status === "سارية"
      ? "bg-emerald-500/20 text-emerald-100"
      : status === "بانتظار التجديد"
        ? "bg-amber-400/20 text-amber-100"
        : "bg-red-500/20 text-red-100";

  return (
    <div className="relative overflow-hidden rounded-3xl brand-gradient p-6 text-brand-foreground shadow-soft">
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "radial-gradient(circle at 10% 20%, white 1px, transparent 1px), radial-gradient(circle at 90% 80%, white 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={logo.url}
            alt="شعار الرابطة"
            className="h-12 w-12 rounded-xl bg-white/90 object-contain p-1"
          />
          <div className="leading-tight">
            <p className="text-xs opacity-90">رابطة رواد BME</p>
            <p className="text-sm font-extrabold">البطاقة الرقمية — العضوية {tier}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur ${statusColor}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> {status}
        </span>
      </div>

      <div className="relative mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <p className="text-[11px] opacity-80">الاسم</p>
          <p className="text-xl font-extrabold tracking-tight">{name}</p>
          <p className="mt-3 text-[11px] opacity-80">كود العضوية</p>
          <p className="font-mono text-lg font-extrabold tracking-widest">{memberId}</p>
        </div>
        {showQr && (
          <div className="shrink-0">
            <QrCodeDisplay value={memberId} size={120} />
            <p className="mt-2 text-center text-[10px] opacity-90">امسح للحضور</p>
          </div>
        )}
      </div>

      <div className="relative mt-5 grid grid-cols-2 gap-3 text-xs">
        <Field label="الجامعة" value={university || "—"} />
        <Field label="المرحلة" value={stage || "—"} />
        <Field label="سارية حتى" value={validUntil} />
        <Field label="الحالة" value={status} />
      </div>

      <div className="relative mt-5 flex items-center justify-between text-[11px] opacity-90">
        <span className="inline-flex items-center gap-1">
          <BadgeCheck className="h-3.5 w-3.5" /> بطاقة معتمدة
        </span>
        <span>bmepioneers.org</span>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur">
      <p className="opacity-80">{label}</p>
      <p className="mt-0.5 font-bold">{value}</p>
    </div>
  );
}
