import { Link } from "@/i18n/navigation";
import type { TopicFilterChip } from "@/lib/topic-filters";

export function TopicFilterRow({
  chips,
  current,
  allLabel,
  label,
}: {
  chips: TopicFilterChip[];
  current: string;
  allLabel: string;
  label: string;
}) {
  if (chips.length === 0) return null;
  return (
    <div className="paper-topic-filters" data-row="" role="group" aria-label={label}>
      {chips.map((chip, index) => {
        const selected = chip.slug === current;
        return (
          <Link
            key={chip.slug}
            className="paper-topic-filter"
            href={`/watch/t/${chip.slug}`}
            data-f=""
            data-first={index === 0 ? "" : undefined}
            aria-current={selected ? "page" : undefined}
          >
            {index === 0 ? allLabel : chip.label}
          </Link>
        );
      })}
    </div>
  );
}
