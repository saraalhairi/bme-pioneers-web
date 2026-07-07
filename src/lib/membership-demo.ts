import type { AppRole } from "@/hooks/useAuth";
import QRCode from "qrcode";

export type MembershipType = "student" | "core";

export type MembershipApplication = {
  id: string;
  fullName: string;
  university: string;
  stage: string;
  personalInfo: string;
  submittedAt: string;
  membershipType: MembershipType;
  avatarUrl: string | null;
  email: string;
  phone: string;
  bio: string;
};

export type MembershipMember = {
  id: string;
  fullName: string;
  university: string;
  stage: string;
  personalInfo: string;
  joinedAt: string;
  membershipType: MembershipType;
  avatarUrl: string | null;
  memberId: string;
  qrValue: string;
  email: string;
  phone: string;
  bio: string;
  stars: number;
};

type MembershipDemoState = {
  applications: MembershipApplication[];
  members: MembershipMember[];
  membershipManagementPermissionGranted: boolean;
};

const STORAGE_KEY = "bme-membership-demo-state";

function createAvatarUrl(name: string) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="80" fill="#0f766e" />
      <circle cx="80" cy="62" r="32" fill="#ffffff" opacity="0.95" />
      <path d="M40 132c10-26 30-38 40-38s30 12 40 38" fill="#ffffff" opacity="0.95" />
      <text x="80" y="152" text-anchor="middle" font-size="22" font-family="Cairo, Arial" fill="#ffffff">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildDefaultState(): MembershipDemoState {
  return {
    applications: [
      {
        id: "app-1",
        fullName: "سارة محمد علي",
        university: "جامعة بغداد",
        stage: "المرحلة الرابعة",
        personalInfo: "طالبة مهتمة بالابتكار الطبي ومشاركة الأنشطة الطلابية.",
        submittedAt: "2026-06-20T09:30:00.000Z",
        membershipType: "student",
        avatarUrl: createAvatarUrl("سارة محمد علي"),
        email: "sara@example.com",
        phone: "07701234567",
        bio: "مشاركة فعالة في الأنشطة العلمية والمهتمة بالتصميم الطبي.",
      },
      {
        id: "app-2",
        fullName: "أحمد لؤي حسين",
        university: "جامعة الموصل",
        stage: "المرحلة الثالثة",
        personalInfo: "يبحث عن فرص تطوير مهاراته العملية في المجال الطبي والتقني.",
        submittedAt: "2026-06-21T13:10:00.000Z",
        membershipType: "core",
        avatarUrl: createAvatarUrl("أحمد لؤي حسين"),
        email: "ahmed@example.com",
        phone: "07707654321",
        bio: "يرغب في المساهمة في تنظيم الفعاليات والورش.",
      },
      {
        id: "app-3",
        fullName: "ليال خليل فارس",
        university: "جامعة البصرة",
        stage: "المرحلة الخامسة",
        personalInfo: "طالبة مهتمة بالبحث والتدريب في مجال الأجهزة الطبية.",
        submittedAt: "2026-06-22T11:00:00.000Z",
        membershipType: "student",
        avatarUrl: createAvatarUrl("ليال خليل فارس"),
        email: "liyal@example.com",
        phone: "07701112222",
        bio: "مشاركة في مشاريع الفريق والفعاليات الأكاديمية.",
      },
      {
        id: "app-4",
        fullName: "محمد صالح رعد",
        university: "جامعة الأنبار",
        stage: "المرحلة الثانية",
        personalInfo: "يطمح إلى استكشاف المجال من خلال الورش والتدريب العملي.",
        submittedAt: "2026-06-24T08:45:00.000Z",
        membershipType: "core",
        avatarUrl: createAvatarUrl("محمد صالح رعد"),
        email: "mohammed@example.com",
        phone: "07708889999",
        bio: "مشارك نشط ويهتم بالعمل الجماعي والتنسيق.",
      },
    ],
    members: [],
    membershipManagementPermissionGranted: false,
  };
}

function normalizeState(value: Partial<MembershipDemoState> | null | undefined): MembershipDemoState {
  const defaultState = buildDefaultState();
  const members = Array.isArray(value?.members)
    ? value!.members.map((member) => ({
        ...member,
        stars: typeof member.stars === "number" ? member.stars : 0,
      }))
    : defaultState.members;

  return {
    applications: Array.isArray(value?.applications) ? value!.applications : defaultState.applications,
    members,
    membershipManagementPermissionGranted: Boolean(value?.membershipManagementPermissionGranted),
  };
}

function readState(): MembershipDemoState {
  if (typeof window === "undefined") {
    return buildDefaultState();
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEY);
  if (!storedValue) {
    const defaultState = buildDefaultState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
    return defaultState;
  }

  try {
    const parsed = JSON.parse(storedValue) as Partial<MembershipDemoState>;
    return normalizeState(parsed);
  } catch {
    const defaultState = buildDefaultState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
    return defaultState;
  }
}

function writeState(state: MembershipDemoState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getMembershipDemoState() {
  return readState();
}

export function getMembershipApplications() {
  return getMembershipDemoState().applications;
}

export function getMembershipMembers() {
  return getMembershipDemoState().members;
}

export function hasMembershipManagementPermission(role?: AppRole | null) {
  if (role === "leader") return true;
  if (role === "admin") return getMembershipDemoState().membershipManagementPermissionGranted;
  return false;
}

export function grantMembershipManagementPermission() {
  const state = getMembershipDemoState();
  state.membershipManagementPermissionGranted = true;
  writeState(state);
  return state.membershipManagementPermissionGranted;
}

export function acceptMembershipApplication(applicationId: string) {
  const state = getMembershipDemoState();
  const application = state.applications.find((item) => item.id === applicationId);
  if (!application) return null;

  const memberId = buildDemoMemberId(application.membershipType, state.members.length + 1);
  const member: MembershipMember = {
    id: application.id,
    fullName: application.fullName,
    university: application.university,
    stage: application.stage,
    personalInfo: application.personalInfo,
    joinedAt: new Date().toISOString(),
    membershipType: application.membershipType,
    avatarUrl: application.avatarUrl,
    memberId,
    qrValue: `demo-${memberId}`,
    email: application.email,
    phone: application.phone,
    bio: application.bio,
    stars: 0,
  };

  state.applications = state.applications.filter((item) => item.id !== applicationId);
  state.members = [member, ...state.members];
  writeState(state);
  return member;
}

export function rejectMembershipApplication(applicationId: string) {
  const state = getMembershipDemoState();
  state.applications = state.applications.filter((item) => item.id !== applicationId);
  writeState(state);
  return state.applications;
}

export function getPendingStudents() {
  return getMembershipApplications().filter((item) => item.membershipType === "student");
}

export function getStudentMembers() {
  return getMembershipMembers().filter((item) => item.membershipType === "student");
}

export function getCoreMembers() {
  return getMembershipMembers().filter((item) => item.membershipType === "core");
}

export function membershipTypeLabel(value: MembershipType) {
  return value === "student" ? "العضوية الطلابية" : "العضوية الأساسية";
}

export function membershipTypeBadgeClass(value: MembershipType) {
  return value === "student"
    ? "bg-[color:var(--brand-soft)] text-brand"
    : "bg-[color:var(--accent)] text-[color:var(--accent-foreground)]";
}

export async function createDemoQrCodeUrl(value: string) {
  try {
    return await QRCode.toDataURL(value, {
      width: 140,
      margin: 1,
      color: { dark: "#0f766e", light: "#ffffff" },
    });
  } catch {
    return null;
  }
}

export function buildDemoMemberId(type: MembershipType, index: number) {
  const prefix = type === "student" ? "STU" : "CORE";
  return `${prefix}-${String(index).padStart(3, "0")}`;
}

export function updateMemberStars(memberId: string, amount: number) {
  const state = readState();
  const member = state.members.find((item) => item.memberId === memberId);
  if (!member) return null;

  member.stars += amount;
  writeState(state);
  return member;
}

export function getMembershipMemberByEmail(email?: string | null) {
  if (!email) return null;
  return getMembershipMembers().find((member) => member.email.toLowerCase() === email.toLowerCase()) ?? null;
}
