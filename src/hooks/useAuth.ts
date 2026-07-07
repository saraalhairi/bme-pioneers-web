import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { clearDemoAccessRole, getDemoAccessRole } from "@/lib/dev-demo";

export type AppRole = "user" | "student" | "core" | "leader" | "admin";

export type Profile = {
  id: string;
  full_name: string | null;
  university: string | null;
  stage: string | null;
  phone: string | null;
  email: string | null;
  avatar_url: string | null;
  bio: string | null;
  stars: number;
  title: string | null;
  joined_at: string | null;
};

function createDemoUserId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "00000000-0000-4000-8000-000000000000";
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole>("user");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const demoRole = getDemoAccessRole();
    if (demoRole) {
      const demoUserId = createDemoUserId();
      setSession(null);
      setUser({ id: demoUserId, email: `${demoRole}@demo.local` } as User);
      setRole(demoRole);
      setProfile({
        id: demoUserId,
        full_name: `${demoRole} Demo`,
        university: "Demo University",
        stage: "Demo Stage",
        phone: null,
        email: `${demoRole}@demo.local`,
        avatar_url: null,
        bio: "Temporary developer preview",
        stars: demoRole === "leader" ? 120 : demoRole === "core" ? 90 : demoRole === "student" ? 45 : demoRole === "admin" ? 250 : 12,
        title: demoRole === "admin" ? "Admin" : demoRole === "leader" ? "Team Leader" : demoRole === "core" ? "Core Member" : demoRole === "student" ? "Student Member" : "New Member",
        joined_at: new Date().toISOString(),
      } as Profile);
      setLoading(false);
      return;
    }

    let mounted = true;

    const loadRoleAndProfile = async (uid: string) => {
      const [{ data: roles }, { data: prof }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", uid),
        supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      ]);
      if (!mounted) return;
      const list = (roles ?? []).map((r) => r.role as AppRole);
      const priority: AppRole[] = ["admin", "leader", "core", "student", "user"];
      const best = priority.find((p) => list.includes(p)) ?? "user";
      setRole(best);
      setProfile(prof as Profile | null);
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        setTimeout(() => loadRoleAndProfile(sess.user.id), 0);
      } else {
        setRole("user");
        setProfile(null);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) loadRoleAndProfile(data.session.user.id);
      setLoading(false);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    clearDemoAccessRole();
    setSession(null);
    setUser(null);
    setRole("user");
    setProfile(null);
    if (typeof supabase?.auth?.signOut === "function") {
      await supabase.auth.signOut();
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setProfile(data as Profile | null);
  };

  return { session, user, role, profile, loading, signOut, refreshProfile };
}
