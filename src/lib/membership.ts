import { supabase } from "@/integrations/supabase/client";

// كود العضوية: BME-XXXXXX (سداسي مبني من UUID المستخدم — ثابت مدى الحياة)
export function buildMembershipCode(userId: string): string {
  const clean = userId.replace(/-/g, "").toUpperCase();
  return `BME-${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}

function isValidUuid(value: string | null | undefined): boolean {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

// يُنشئ كود العضوية في قاعدة البيانات إن لم يكن موجوداً
export async function ensureMembershipCode(userId: string): Promise<string> {
  if (!isValidUuid(userId)) {
    return buildMembershipCode(userId);
  }

  const { data: existing } = await supabase
    .from("membership_codes")
    .select("code")
    .eq("user_id", userId)
    .maybeSingle();
  if (existing?.code) return existing.code;
  const code = buildMembershipCode(userId);
  await supabase.from("membership_codes").insert({ user_id: userId, code });
  return code;
}
