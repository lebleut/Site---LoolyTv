"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  clearGuest,
  EMPTY_GUEST,
  readGuest,
  rememberResume,
  toggleShelf,
  writeGuest,
  type GuestState,
  type ResumeItem,
  type ShelfItem,
} from "@/platform/guest/store";

type GuestApi = {
  state: GuestState;
  ready: boolean;
  save: (item: ShelfItem) => void;
  saved: (id: string) => boolean;
  setAge: (age: string) => void;
  setShelfOnly: (value: boolean) => void;
  remember: (item: ResumeItem) => void;
  clear: () => void;
};

const GuestContext = createContext<GuestApi | null>(null);

export function GuestProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GuestState>({ ...EMPTY_GUEST, shelf: [], resume: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = readGuest();
    writeGuest(loaded);
    setState(loaded);
    setReady(true);
  }, []);

  const api = useMemo<GuestApi>(
    () => ({
      state,
      ready,
      save: (item) => setState(writeGuest(toggleShelf(readGuest(), item))),
      saved: (id) => state.shelf.some((item) => item.id === id),
      setAge: (age) => setState(writeGuest({ ...readGuest(), age })),
      setShelfOnly: (shelfOnly) => setState(writeGuest({ ...readGuest(), shelfOnly })),
      remember: (item) => setState(writeGuest(rememberResume(readGuest(), item))),
      clear: () => setState(clearGuest()),
    }),
    [state, ready],
  );

  return <GuestContext.Provider value={api}>{children}</GuestContext.Provider>;
}

export function useGuest(): GuestApi {
  const value = useContext(GuestContext);
  if (!value) throw new Error("GuestProvider missing");
  return value;
}
