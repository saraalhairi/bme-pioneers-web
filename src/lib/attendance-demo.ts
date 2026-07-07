import type { AppRole } from "@/hooks/useAuth";
import { getMembershipMembers, updateMemberStars } from "@/lib/membership-demo";

export type AttendanceItemType = "workshop" | "event";

export type AttendanceRecord = {
  id: string;
  memberId: string;
  memberName: string;
  membershipType: string;
  memberAvatarUrl: string | null;
  memberEmail: string | null;
  itemId: string;
  itemType: AttendanceItemType;
  itemTitle: string;
  itemDate: string;
  itemTime: string;
  attendedAt: string;
  attendanceStatus: "present";
  earnedStars: number;
};

type AttendanceDemoState = {
  records: AttendanceRecord[];
  attendanceManagementPermissionGranted: boolean;
};

const STORAGE_KEY = "bme-attendance-demo-state";

function buildDefaultState(): AttendanceDemoState {
  return {
    records: [],
    attendanceManagementPermissionGranted: false,
  };
}

function readState(): AttendanceDemoState {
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
    return JSON.parse(storedValue) as AttendanceDemoState;
  } catch {
    const defaultState = buildDefaultState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
    return defaultState;
  }
}

function writeState(state: AttendanceDemoState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function hasAttendanceManagementAccess(role?: AppRole | null) {
  if (role === "leader") return true;
  if (role === "admin") return readState().attendanceManagementPermissionGranted;
  return false;
}

export function grantAttendanceManagementPermission() {
  const state = readState();
  state.attendanceManagementPermissionGranted = true;
  writeState(state);
  return true;
}

export function getAttendanceRecordsForItem(itemId: string) {
  return readState().records.filter((record) => record.itemId === itemId);
}

export function getAttendanceStatsForItem(itemId: string) {
  const records = getAttendanceRecordsForItem(itemId);
  const uniqueMembers = new Set(records.map((record) => record.memberId));
  return {
    totalCount: records.length,
    uniqueMembers: uniqueMembers.size,
    totalStars: records.reduce((sum, record) => sum + record.earnedStars, 0),
  };
}

export function getAttendanceHistoryForMember(memberId: string) {
  return readState().records.filter((record) => record.memberId === memberId);
}

export function getAttendanceStatsForMember(memberId: string) {
  const records = getAttendanceHistoryForMember(memberId);
  const uniqueWorkshops = new Set(records.map((record) => record.itemId));
  return {
    totalWorkshopsAttended: uniqueWorkshops.size,
    totalEarnedStars: records.reduce((sum, record) => sum + record.earnedStars, 0),
    history: records,
  };
}

export function registerAttendance(input: {
  memberQrValue: string;
  itemId: string;
  itemType: AttendanceItemType;
  itemTitle: string;
  itemDate: string;
  itemTime: string;
  earnedStars: number;
}) {
  const state = readState();
  const member = getMembershipMembers().find((item) => item.qrValue === input.memberQrValue);

  if (!member) {
    return { ok: false as const, message: "لم يتم العثور على عضو بهذا الرمز." };
  }

  const duplicate = state.records.some((record) => record.memberId === member.memberId && record.itemId === input.itemId);
  if (duplicate) {
    return { ok: false as const, message: "تم تسجيل حضور هذا العضو مسبقاً" };
  }

  const record: AttendanceRecord = {
    id: `att-${Date.now()}`,
    memberId: member.memberId,
    memberName: member.fullName,
    membershipType: member.membershipType,
    memberAvatarUrl: member.avatarUrl,
    memberEmail: member.email,
    itemId: input.itemId,
    itemType: input.itemType,
    itemTitle: input.itemTitle,
    itemDate: input.itemDate,
    itemTime: input.itemTime,
    attendedAt: new Date().toISOString(),
    attendanceStatus: "present",
    earnedStars: input.earnedStars,
  };

  state.records = [record, ...state.records];
  writeState(state);

  updateMemberStars(member.memberId, input.earnedStars);

  return { ok: true as const, message: "تم تسجيل الحضور بنجاح.", record };
}
