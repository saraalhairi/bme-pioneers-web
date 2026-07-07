import type { AppRole } from "@/hooks/useAuth";

export const DEMO_ACCESS_STORAGE_KEY = "bme-demo-access-role";

export type DemoRoleOption = {
  value: AppRole;
  label: string;
  description: string;
};

export const demoRoleOptions: DemoRoleOption[] = [
  {
    value: "user",
    label: "Regular Student",
    description: "Preview the default student experience without authentication.",
  },
  {
    value: "student",
    label: "Student Member",
    description: "See the student member dashboard with membership details.",
  },
  {
    value: "core",
    label: "Core Team Member",
    description: "Preview the core team experience and team-oriented views.",
  },
  {
    value: "leader",
    label: "Team Leader",
    description: "Explore the leadership dashboard and team management areas.",
  },
  {
    value: "admin",
    label: "Admin",
    description: "Inspect the full admin-style dashboard experience.",
  },
];

export function isDemoAccessEnabled() {
  if (typeof window === "undefined") return false;
  return Boolean(window.localStorage.getItem(DEMO_ACCESS_STORAGE_KEY));
}

export function getDemoAccessRole(): AppRole | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(DEMO_ACCESS_STORAGE_KEY);
  if (!stored) return null;
  return demoRoleOptions.some((option) => option.value === stored) ? (stored as AppRole) : null;
}

export function setDemoAccessRole(role: AppRole) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_ACCESS_STORAGE_KEY, role);
}

export function clearDemoAccessRole() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_ACCESS_STORAGE_KEY);
}
