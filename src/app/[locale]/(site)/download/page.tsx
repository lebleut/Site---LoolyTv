import { redirect } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

/** App download is paused. Old /download links land on the web platform. */
export default async function DownloadPage({ params }: Props) {
  const { locale } = await params;
  redirect({ href: "/watch", locale });
}
