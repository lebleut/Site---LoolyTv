"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useGuest } from "./GuestProvider";

const AGES = [
  { value: "", key: "allAges" },
  { value: "AGE_2_4", key: "age24" },
  { value: "AGE_5_8", key: "age58" },
  { value: "AGE_9_12", key: "age912" },
] as const;

export function AgeFilter() {
  const t = useTranslations("platform");
  const router = useRouter();
  const { state, setAge } = useGuest();

  return (
    <div className="paper-ages" data-row="">
      {AGES.map((age, index) => (
        <button
          key={age.value || "all"}
          className="paper-btn small paper"
          type="button"
          data-f=""
          data-first={index === 0 ? "" : undefined}
          aria-pressed={state.age === age.value}
          onClick={() => {
            setAge(age.value);
            router.refresh();
          }}
        >
          {t(age.key)}
        </button>
      ))}
    </div>
  );
}
