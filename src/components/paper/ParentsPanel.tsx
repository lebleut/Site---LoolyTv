"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { AgeFilter } from "./AgeFilter";
import { useGuest } from "./GuestProvider";
import { deviceKey } from "@/platform/guest/store";

function newGate() {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  const answers = new Set([a * b]);
  while (answers.size < 4) answers.add(a * b + (Math.floor(Math.random() * 15) - 7 || 9));
  return { a, b, answers: [...answers].sort((left, right) => left - right) };
}

export function ParentsPanel({ country }: { country: string }) {
  const t = useTranslations("platform");
  const locale = useLocale();
  const guest = useGuest();
  const [open, setOpen] = useState(false);
  const [miss, setMiss] = useState(false);
  const [gate, setGate] = useState(newGate);
  const [playlistId, setPlaylistId] = useState("");
  const [reason, setReason] = useState("not_kids");
  const [thanks, setThanks] = useState(false);
  const [suggest, setSuggest] = useState("");
  const [suggested, setSuggested] = useState(false);
  const [id, setId] = useState("");

  useEffect(() => {
    setId(deviceKey());
  }, []);

  const shelf = guest.state.shelf;
  const selected = useMemo(() => shelf.find((item) => item.id === playlistId) ?? shelf[0], [playlistId, shelf]);

  if (!open) {
    return (
      <div className="paper-gate">
        <h1>{t("gateTitle")}</h1>
        <p>
          {miss ? `${t("gateWrong")} ` : ""}
          {t("gateQuestion", { a: gate.a, b: gate.b })}
        </p>
        <div className="paper-answers" data-row="">
          {gate.answers.map((answer, index) => (
            <button
              key={answer}
              className="paper-btn paper"
              type="button"
              data-f=""
              data-first={index === 0 ? "" : undefined}
              onClick={() => {
                if (answer === gate.a * gate.b) {
                  setOpen(true);
                  setMiss(false);
                } else {
                  setMiss(true);
                  setGate(newGate());
                }
              }}
            >
              {answer}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="paper-page">
      <h1>{t("adults")}</h1>
      <div className="paper-sheets">
        <section>
          <h2>{t("guest")}</h2>
          <p>{t("guestHelp")}</p>
          {id ? (
            <p>
              {t("deviceId")}: <code>{id}</code>
            </p>
          ) : null}
          <p>{t("deviceIdHelp")}</p>
        </section>
        <section>
          <h2>{t("age")}</h2>
          <AgeFilter />
        </section>
        <section>
          <h2>{t("language")}</h2>
          <LanguageSwitcher />
        </section>
        <section>
          <h2>{t("shelfOnly")}</h2>
          <p>{t("shelfOnlyHelp")}</p>
          <button
            className="paper-btn small paper"
            type="button"
            data-f=""
            aria-pressed={guest.state.shelfOnly}
            onClick={() => guest.setShelfOnly(!guest.state.shelfOnly)}
          >
            {guest.state.shelfOnly ? t("saved") : t("shelfOnly")}
          </button>
        </section>
        <section>
          <h2>{t("clearDevice")}</h2>
          <p>{t("clearDeviceHelp")}</p>
          <p>{t("gateHelp")}</p>
          <button
            className="paper-btn small ink"
            type="button"
            data-f=""
            onClick={() => {
              guest.clear();
              setId("");
            }}
          >
            {t("clearDevice")}
          </button>
        </section>
        <section>
          <h2>{t("report")}</h2>
          <p>{t("reportHelp")}</p>
          {shelf.length === 0 ? (
            <p>{t("shelfEmpty")}</p>
          ) : thanks ? (
            <p>{t("reportThanks")}</p>
          ) : (
            <form
              className="paper-report"
              onSubmit={async (event) => {
                event.preventDefault();
                if (!selected) return;
                const response = await fetch("/api/kids/report", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    playlistId: selected.id,
                    playlistTitle: selected.title,
                    reason,
                    mathA: gate.a,
                    mathB: gate.b,
                    mathAnswer: gate.a * gate.b,
                    deviceKey: deviceKey(),
                    language: locale,
                    country,
                  }),
                });
                if (response.ok) setThanks(true);
              }}
            >
              <select value={selected?.id ?? ""} onChange={(event) => setPlaylistId(event.target.value)} data-f="">
                {shelf.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
              <select value={reason} onChange={(event) => setReason(event.target.value)} data-f="">
                <option value="inappropriate">{t("reasonInappropriate")}</option>
                <option value="not_kids">{t("reasonNotKids")}</option>
                <option value="broken">{t("reasonBroken")}</option>
                <option value="other">{t("reasonOther")}</option>
              </select>
              <button className="paper-btn small" type="submit" data-f="">
                {t("reportSend")}
              </button>
            </form>
          )}
        </section>
        <section>
          <h2>{t("suggest")}</h2>
          <p>{t("suggestHelp")}</p>
          {suggested ? (
            <p>{t("suggestThanks")}</p>
          ) : (
            <form
              className="paper-report"
              onSubmit={async (event) => {
                event.preventDefault();
                const input = suggest.trim();
                if (!input) return;
                const response = await fetch("/api/kids/suggest", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    input,
                    mathA: gate.a,
                    mathB: gate.b,
                    mathAnswer: gate.a * gate.b,
                    language: locale,
                    country,
                  }),
                });
                if (response.ok) setSuggested(true);
              }}
            >
              <input
                value={suggest}
                onChange={(event) => setSuggest(event.target.value)}
                placeholder={t("suggestPlaceholder")}
                aria-label={t("suggestPlaceholder")}
                maxLength={500}
                data-f=""
              />
              <button className="paper-btn small" type="submit" data-f="">
                {t("suggestSend")}
              </button>
            </form>
          )}
        </section>
        <section>
          <p>{t("adsNote")}</p>
        </section>
      </div>
    </div>
  );
}
