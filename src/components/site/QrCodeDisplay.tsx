import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCodeDisplay({ value, size = 140 }: { value: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, { width: size * 2, margin: 1, color: { dark: "#0a2540", light: "#ffffff" } })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);
  return (
    <div
      className="grid place-items-center rounded-2xl bg-white p-2"
      style={{ width: size + 16, height: size + 16 }}
    >
      {dataUrl ? (
        <img src={dataUrl} alt={`رمز QR للعضوية ${value}`} width={size} height={size} />
      ) : (
        <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
      )}
    </div>
  );
}
