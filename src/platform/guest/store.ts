export const GUEST_KEY = "looly.v1";
export const SHELF_LIMIT = 20;
export const RESUME_LIMIT = 50;

export type ShelfItem = {
  id: string;
  title: string;
  thumbnail: string | null;
  videoCount: number;
};

export type ResumeItem = {
  playlistId: string;
  videoId: string;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: number;
  title: string;
  thumbnail: string | null;
  videoCount: number;
};

export type GuestState = {
  v: 1;
  shelf: ShelfItem[];
  resume: ResumeItem[];
  age: string;
  shelfOnly: boolean;
};

export const EMPTY_GUEST: GuestState = {
  v: 1,
  shelf: [],
  resume: [],
  age: "",
  shelfOnly: false,
};

type Memory = { value: GuestState | null };

const memory: Memory = { value: null };

function storage(): Storage | null {
  try {
    const probe = "__looly__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeGuest(raw: unknown): GuestState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_GUEST, shelf: [], resume: [] };
  const data = raw as Partial<GuestState>;
  return {
    v: 1,
    shelf: Array.isArray(data.shelf) ? data.shelf.filter((item) => item && typeof item.id === "string").slice(0, SHELF_LIMIT) : [],
    resume: Array.isArray(data.resume)
      ? data.resume.filter((item) => item && typeof item.playlistId === "string").slice(0, RESUME_LIMIT)
      : [],
    age: typeof data.age === "string" ? data.age : "",
    shelfOnly: data.shelfOnly === true,
  };
}

export function readGuest(): GuestState {
  if (memory.value) return memory.value;
  const local = typeof window === "undefined" ? null : storage();
  if (!local) {
    memory.value = { ...EMPTY_GUEST, shelf: [], resume: [] };
    return memory.value;
  }
  try {
    memory.value = normalizeGuest(JSON.parse(local.getItem(GUEST_KEY) || "null"));
  } catch {
    memory.value = { ...EMPTY_GUEST, shelf: [], resume: [] };
  }
  return memory.value;
}

export function writeGuest(next: GuestState): GuestState {
  const state = normalizeGuest(next);
  memory.value = state;
  const local = typeof window === "undefined" ? null : storage();
  if (local) {
    try {
      local.setItem(GUEST_KEY, JSON.stringify(state));
    } catch {
      // Session memory still holds the change when the quota is full.
    }
  }
  if (typeof document !== "undefined") {
    document.cookie = `looly_age=${encodeURIComponent(state.age)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.cookie = `looly_shelf_only=${state.shelfOnly ? "1" : "0"}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }
  return state;
}

export function toggleShelf(state: GuestState, item: ShelfItem): GuestState {
  const exists = state.shelf.some((entry) => entry.id === item.id);
  const shelf = exists ? state.shelf.filter((entry) => entry.id !== item.id) : [...state.shelf, item].slice(0, SHELF_LIMIT);
  return { ...state, shelf };
}

export function rememberResume(state: GuestState, item: ResumeItem): GuestState {
  const resume = [item, ...state.resume.filter((entry) => entry.playlistId !== item.playlistId)].slice(0, RESUME_LIMIT);
  return { ...state, resume };
}

export function clearGuest(): GuestState {
  const local = typeof window === "undefined" ? null : storage();
  if (local) {
    try {
      local.removeItem("looly.device");
    } catch {
      // The shelf clear still proceeds when storage is unavailable.
    }
  }
  return writeGuest({ ...EMPTY_GUEST, shelf: [], resume: [] });
}

export function deviceKey(): string {
  const key = "looly.device";
  try {
    const existing = window.localStorage.getItem(key);
    if (existing && existing.length >= 8) return existing;
    const created = crypto.randomUUID();
    window.localStorage.setItem(key, created);
    return created;
  } catch {
    return "guest-session";
  }
}
