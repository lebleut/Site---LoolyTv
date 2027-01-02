import { cookies } from "next/headers";
import { isDemoAgeBand } from "./demo-locale";

/** Age chosen in Grown-ups. A preference cookie, not an identifier. */
export async function guestAge(): Promise<string> {
  const value = (await cookies()).get("looly_age")?.value ?? "";
  return isDemoAgeBand(value) ? value : "";
}

export async function guestShelfOnly(): Promise<boolean> {
  return (await cookies()).get("looly_shelf_only")?.value === "1";
}
