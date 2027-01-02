import { Link } from "@/i18n/navigation";
import { TopicIcon } from "./TopicIcon";

type Props = {
  href: string;
  label: string;
  slug: string;
  tone?: 0 | 1 | 2 | 3 | 4;
  focusKey?: string;
};

export function TopicTile({ href, label, slug, tone = 0, focusKey }: Props) {
  return (
    <Link className={`paper-topic c${tone}`} href={href} data-f="" data-k={focusKey}>
      <TopicIcon slug={slug} />
      <span>{label}</span>
    </Link>
  );
}
