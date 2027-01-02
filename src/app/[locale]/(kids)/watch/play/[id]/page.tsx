import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { WatchPlayer } from "@/components/paper/WatchPlayer";
import { displayTitle } from "@/lib/display-title";
import { getPathname } from "@/i18n/navigation";
import { loadKidVideos, loadPlaylist, requestCountry } from "@/lib/public-catalog";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ i?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { robots: { index: false, follow: true }, title: `LoolyTv · ${id}` };
}

export default async function PlayPage({ params, searchParams }: Props) {
  const { locale, id } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const country = await requestCountry();
  const [playlist, videos] = await Promise.all([loadPlaylist(country, id), loadKidVideos(country, id)]);
  if (!playlist || videos.length === 0) notFound();
  const t = await getTranslations("platform");
  const startIndex = Number.parseInt(query.i ?? "0", 10);

  return (
    <WatchPlayer
      playlist={{
        id: playlist.id,
        title: displayTitle(playlist.title),
        thumbnail: playlist.thumbnail ?? null,
        videoCount: videos.length,
      }}
      videos={videos}
      startIndex={Number.isFinite(startIndex) ? startIndex : 0}
      country={country}
      labels={{
        play: t("play"),
        pause: t("pause"),
        next: t("next"),
        previous: t("previous"),
        leave: t("stopHere"),
        playNow: t("playNow"),
        stopHere: t("stopHere"),
        nextIn: t("nextIn", { n: "{n}" }),
        theEnd: t("theEnd"),
        again: t("again"),
        backHome: t("backHome"),
        fullscreen: t("fullscreen"),
        queue: t("queue"),
        seek: t("seek"),
        resting: t("resting"),
        restingText: t("restingText"),
        showControls: t("showControls"),
        rotate: t("rotate"),
      }}
      leaveHref={getPathname({ locale, href: `/watch/p/${playlist.id}` })}
      homeHref={getPathname({ locale, href: "/watch" })}
    />
  );
}
