import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CoverImage } from "@/components/paper/CoverImage";
import { PlaylistPlayButton } from "@/components/paper/PlaylistPlayButton";
import { SaveButton } from "@/components/paper/SaveButton";
import { displayTitle } from "@/lib/display-title";
import { COVER_THUMB_SIZES, EPISODE_THUMB_SIZES, queueThumbnail } from "@/lib/queue-thumbnail";
import { loadKidVideos, loadPlaylist, requestCountry } from "@/lib/public-catalog";

type Props = { params: Promise<{ locale: string; id: string }> };

function formatClock(seconds: number) {
  const total = Math.max(0, Math.floor(seconds || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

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
  const coverSource = playlist.thumbnail?.trim() || videos[0]?.thumbnail || "";
  const cover = queueThumbnail(videos[0]?.youtubeId ?? playlist.id, coverSource);
  const channel = playlist.channelTitle?.trim();
  const count = t("videos", { n: videos.length });
  const meta = channel ? `${channel}, ${count}` : count;

  return (
    <div className="paper-page paper-detail">
      <div className="paper-d-top">
        <CoverImage
          className="paper-d-img"
          src={cover.src || "/brand/logo.png"}
          srcSet={cover.srcSet}
          sizes={COVER_THUMB_SIZES}
          width={640}
          height={360}
        />
        <div>
          <h1 dir="auto">{displayTitle(playlist.title)}</h1>
          <p dir="auto">{meta}</p>
          <div className="paper-actions" data-row="">
            <PlaylistPlayButton
              playlistId={playlist.id}
              videoIds={videos.map((video) => video.youtubeId)}
            />
            <SaveButton
              item={{
                id: playlist.id,
                title: playlist.title,
                thumbnail: playlist.thumbnail ?? null,
                videoCount: videos.length,
              }}
            />
          </div>
          <p className="paper-quiet">
            <Link href="/watch/parents" data-f="">
              {t("report")}
            </Link>
          </p>
        </div>
      </div>
      <ol className="paper-eps">
        {videos.map((video, index) => {
          const thumb = queueThumbnail(video.youtubeId, video.thumbnail);
          return (
            <li key={video.id}>
              <Link href={`/watch/play/${playlist.id}?i=${index}`} data-f="" dir="auto">
                <span className="paper-thumb">
                  <img
                    src={thumb.src}
                    srcSet={thumb.srcSet}
                    sizes={EPISODE_THUMB_SIZES}
                    alt=""
                    width={320}
                    height={180}
                    loading="lazy"
                  />
                </span>
                <span className="paper-card-title">{displayTitle(video.title)}</span>
                <span className="paper-card-meta">{formatClock(video.duration)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
