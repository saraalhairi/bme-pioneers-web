import type { AppRole } from "@/hooks/useAuth";

export type WorkshopItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  date: string;
  time: string;
  location: string;
  stars: number;
  maxParticipants: string;
  requiresRegistration: boolean;
  createdAt: string;
  organizer: string;
  registeredCount: number;
  archived: boolean;
  cancelled: boolean;
};

export type EventItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  date: string;
  time: string;
  location: string;
  stars: number;
  maxParticipants: string;
  requiresRegistration: boolean;
  createdAt: string;
  organizer: string;
  registeredCount: number;
  archived: boolean;
  cancelled: boolean;
};

export type WorkshopRegistrationRequest = {
  id: string;
  workshopId: string;
  workshopTitle: string;
  studentName: string;
  membershipType: string;
  studentAvatarUrl: string | null;
  requestedAt: string;
};

export type WorkshopParticipant = {
  id: string;
  workshopId: string;
  studentName: string;
  memberId: string;
  membershipType: string;
  avatarUrl: string | null;
};

type WorkshopsEventsDemoState = {
  workshops: WorkshopItem[];
  events: EventItem[];
  registrationRequests: WorkshopRegistrationRequest[];
  participants: WorkshopParticipant[];
};

const STORAGE_KEY = "bme-workshops-events-demo-state";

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

function buildDefaultState(): WorkshopsEventsDemoState {
  const workshopImage = "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80";
  const eventImage = "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80";

  return {
    workshops: [
      {
        id: "ws-1",
        title: "ورشة تصميم الأجهزة الطبية",
        description: "ورشة تطبيقية لتعليم أساسيات تصميم الأجهزة الطبية باستخدام أدوات عملية.",
        imageUrl: workshopImage,
        date: "2026-07-10",
        time: "10:00",
        location: "قاعة التدريب الرئيسية",
        stars: 8,
        maxParticipants: "30",
        requiresRegistration: true,
        createdAt: new Date().toISOString(),
        organizer: "د. سارة المري",
        registeredCount: 18,
        archived: false,
        cancelled: false,
      },
    ],
    events: [
      {
        id: "ev-1",
        title: "فعالية معرض الابتكار الصحي",
        description: "فعالية جماعية لعرض المشاريع الصحية والابتكارات الطلابية.",
        imageUrl: eventImage,
        date: "2026-07-20",
        time: "14:00",
        location: "المركز الطلابي",
        stars: 5,
        maxParticipants: "50",
        requiresRegistration: true,
        createdAt: new Date().toISOString(),
        organizer: "أ. هدى القحطاني",
        registeredCount: 26,
        archived: false,
        cancelled: false,
      },
    ],
    registrationRequests: [],
    participants: [
      {
        id: "p-1",
        workshopId: "ws-1",
        studentName: "سلمى البكري",
        memberId: "MEM-001",
        membershipType: "عضو",
        avatarUrl: createAvatarUrl("سلمى البكري"),
      },
    ],
  };
}

function normalizeWorkshopItem(item: Partial<WorkshopItem> | null | undefined): WorkshopItem {
  return {
    id: item?.id ?? `ws-${Date.now()}`,
    title: item?.title ?? "ورشة جديدة",
    description: item?.description ?? "",
    imageUrl: item?.imageUrl ?? null,
    date: item?.date ?? "",
    time: item?.time ?? "",
    location: item?.location ?? "",
    stars: Number(item?.stars ?? 5),
    maxParticipants: item?.maxParticipants ?? "",
    requiresRegistration: item?.requiresRegistration ?? true,
    createdAt: item?.createdAt ?? new Date().toISOString(),
    organizer: item?.organizer ?? "فريق الإدارة",
    registeredCount: typeof item?.registeredCount === "number" ? item.registeredCount : 0,
    archived: Boolean(item?.archived),
    cancelled: Boolean(item?.cancelled),
  };
}

function normalizeEventItem(item: Partial<EventItem> | null | undefined): EventItem {
  return {
    id: item?.id ?? `ev-${Date.now()}`,
    title: item?.title ?? "فعالية جديدة",
    description: item?.description ?? "",
    imageUrl: item?.imageUrl ?? null,
    date: item?.date ?? "",
    time: item?.time ?? "",
    location: item?.location ?? "",
    stars: Number(item?.stars ?? 5),
    maxParticipants: item?.maxParticipants ?? "",
    requiresRegistration: item?.requiresRegistration ?? true,
    createdAt: item?.createdAt ?? new Date().toISOString(),
    organizer: item?.organizer ?? "فريق الإدارة",
    registeredCount: typeof item?.registeredCount === "number" ? item.registeredCount : 0,
    archived: Boolean(item?.archived),
    cancelled: Boolean(item?.cancelled),
  };
}

function readState(): WorkshopsEventsDemoState {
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
    const parsed = JSON.parse(storedValue) as Partial<WorkshopsEventsDemoState>;
    return {
      workshops: Array.isArray(parsed.workshops) ? parsed.workshops.map(normalizeWorkshopItem) : buildDefaultState().workshops,
      events: Array.isArray(parsed.events) ? parsed.events.map(normalizeEventItem) : buildDefaultState().events,
      registrationRequests: Array.isArray(parsed.registrationRequests) ? parsed.registrationRequests : [],
      participants: Array.isArray(parsed.participants) ? parsed.participants : [],
    };
  } catch {
    const defaultState = buildDefaultState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
    return defaultState;
  }
}

function writeState(state: WorkshopsEventsDemoState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function hasWorkshopManagementAccess(role?: AppRole | null) {
  return role === "leader" || role === "admin";
}

export function getWorkshops() {
  return readState().workshops;
}

export function getEvents() {
  return readState().events;
}

export function getWorkshopById(workshopId: string) {
  return getWorkshops().find((item) => item.id === workshopId) ?? null;
}

export function getEventById(eventId: string) {
  return getEvents().find((item) => item.id === eventId) ?? null;
}

export function createWorkshop(input: Omit<WorkshopItem, "id" | "createdAt">) {
  const state = readState();
  const workshop: WorkshopItem = {
    id: `ws-${Date.now()}`,
    createdAt: new Date().toISOString(),
    organizer: "فريق الإدارة",
    registeredCount: 0,
    archived: false,
    cancelled: false,
    ...input,
  };
  state.workshops = [workshop, ...state.workshops];
  writeState(state);
  return workshop;
}

export function createEvent(input: Omit<EventItem, "id" | "createdAt">) {
  const state = readState();
  const event: EventItem = {
    id: `ev-${Date.now()}`,
    createdAt: new Date().toISOString(),
    organizer: "فريق الإدارة",
    registeredCount: 0,
    archived: false,
    cancelled: false,
    ...input,
  };
  state.events = [event, ...state.events];
  writeState(state);
  return event;
}

export function duplicateWorkshop(workshopId: string) {
  const state = readState();
  const workshop = state.workshops.find((item) => item.id === workshopId);
  if (!workshop) return null;

  const duplicate: WorkshopItem = {
    ...workshop,
    id: `ws-${Date.now()}`,
    title: `${workshop.title} (نسخة)`,
    date: "",
    time: "",
    registeredCount: 0,
    archived: false,
    cancelled: false,
    createdAt: new Date().toISOString(),
  };

  state.workshops = [duplicate, ...state.workshops];
  writeState(state);
  return duplicate;
}

export function duplicateEvent(eventId: string) {
  const state = readState();
  const event = state.events.find((item) => item.id === eventId);
  if (!event) return null;

  const duplicate: EventItem = {
    ...event,
    id: `ev-${Date.now()}`,
    title: `${event.title} (نسخة)`,
    date: "",
    time: "",
    registeredCount: 0,
    archived: false,
    cancelled: false,
    createdAt: new Date().toISOString(),
  };

  state.events = [duplicate, ...state.events];
  writeState(state);
  return duplicate;
}

export function archiveWorkshop(workshopId: string) {
  const state = readState();
  state.workshops = state.workshops.map((item) => (item.id === workshopId ? { ...item, archived: true } : item));
  writeState(state);
  return true;
}

export function archiveEvent(eventId: string) {
  const state = readState();
  state.events = state.events.map((item) => (item.id === eventId ? { ...item, archived: true } : item));
  writeState(state);
  return true;
}

export function getWorkshopRegistrationRequests() {
  return readState().registrationRequests;
}

export function createWorkshopRegistrationRequest(workshopId: string, studentName: string, membershipType: string, memberId: string) {
  const state = readState();
  const workshop = state.workshops.find((item) => item.id === workshopId);
  if (!workshop) return null;

  const request: WorkshopRegistrationRequest = {
    id: `req-${Date.now()}`,
    workshopId,
    workshopTitle: workshop.title,
    studentName,
    membershipType,
    studentAvatarUrl: createAvatarUrl(studentName),
    requestedAt: new Date().toISOString(),
  };

  state.registrationRequests = [request, ...state.registrationRequests];
  writeState(state);
  return request;
}

export function approveWorkshopRegistrationRequest(requestId: string) {
  const state = readState();
  const request = state.registrationRequests.find((item) => item.id === requestId);
  if (!request) return null;

  const participant: WorkshopParticipant = {
    id: `p-${Date.now()}`,
    workshopId: request.workshopId,
    studentName: request.studentName,
    memberId: `MEM-${requestId.slice(-3).toUpperCase()}`,
    membershipType: request.membershipType,
    avatarUrl: request.studentAvatarUrl,
  };

  state.registrationRequests = state.registrationRequests.filter((item) => item.id !== requestId);
  state.participants = [participant, ...state.participants.filter((item) => item.workshopId !== request.workshopId)];
  writeState(state);
  return participant;
}

export function cancelWorkshopRegistrationRequest(requestId: string) {
  const state = readState();
  state.registrationRequests = state.registrationRequests.filter((item) => item.id !== requestId);
  writeState(state);
  return true;
}

export function getWorkshopParticipants(workshopId: string) {
  return readState().participants.filter((item) => item.workshopId === workshopId);
}

export function parseItemDateTime(dateValue: string, timeValue: string) {
  if (!dateValue) return null;
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hours = 0, minutes = 0] = (timeValue || "00:00").split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

export function getItemStatus(item: WorkshopItem | EventItem) {
  if (item.cancelled) return "ملغي";
  const start = parseItemDateTime(item.date, item.time);
  if (!start) return "قادم";
  const now = new Date();
  if (now < start) return "قادم";
  const inProgressThreshold = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  if (now < inProgressThreshold) return "جارٍ الآن";
  return "منتهي";
}

export function formatDemoDate(dateValue: string) {
  if (!dateValue) return "—";
  try {
    return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(dateValue));
  } catch {
    return dateValue;
  }
}
