import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SaveButton } from "@/components/paper/SaveButton";
import { displayTitle } from "@/lib/display-title";
import { loadKidVideos, loadPlaylist, requestCountry } from "@/lib/public-catalog";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata() {
  return { robots: { index: false, follow: true } };
}

export default async function PlaylistWatchPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const country = await requestCountry();
  const [playlist, videos] = await Promise.all([loadPlaylist(country, id), loadKidVideos(country, id)]);
  if (!playlist || videos.length === 0) notFound();
  const t = await getTranslations("platform");

  return (
    <div className="paper-page">
      <h1 dir="auto">{displayTitle(playlist.title)}</h1>
      <p>{t("videos", { n: videos.length })}</p>
      <div className="paper-actions" data-row="">
        <Link className="paper-btn" href={`/watch/play/${playlist.id}`} data-f="" data-first="">
          {t("play")}
        </Link>
        <SaveButton
          item={{
            id: playlist.id,
            title: playlist.title,
            thumbnail: playlist.thumbnail ?? null,
            videoCount: videos.length,
          }}
        />
      </div>
      <p>
        <Link href="/watch/parents" data-f="">
          {t("report")}
        </Link>
      </p>
      <ol className="paper-eps">
        {videos.map((video, index) => (
          <li key={video.id}>
            <Link href={`/watch/play/${playlist.id}?i=${index}`} data-f="" dir="auto">
              {displayTitle(video.title)}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
