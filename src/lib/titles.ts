// نظام الألقاب بناءً على عدد النجوم
export type TitleTier = {
  name: string;
  min: number;
  color: string; // tailwind text color class
  bg: string;
};

export const TITLE_TIERS: TitleTier[] = [
  { name: "عضو جديد", min: 0, color: "text-slate-700", bg: "bg-slate-100" },
  { name: "عضو واعد", min: 3, color: "text-sky-700", bg: "bg-sky-100" },
  { name: "عضو فعّال", min: 10, color: "text-emerald-700", bg: "bg-emerald-100" },
  { name: "عضو نشط", min: 25, color: "text-indigo-700", bg: "bg-indigo-100" },
  { name: "رائد متميّز", min: 50, color: "text-amber-700", bg: "bg-amber-100" },
  { name: "أسطورة الرواد", min: 100, color: "text-rose-700", bg: "bg-rose-100" },
];

export function getTitleForStars(stars: number): TitleTier {
  let current = TITLE_TIERS[0];
  for (const t of TITLE_TIERS) {
    if (stars >= t.min) current = t;
  }
  return current;
}

export function getNextTitle(stars: number): TitleTier | null {
  for (const t of TITLE_TIERS) {
    if (stars < t.min) return t;
  }
  return null;
}
