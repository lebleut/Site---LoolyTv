import { Link } from "@/i18n/navigation";
import { PlayerIcon } from "./PlayerIcon";

export function ExploreMoreCard({ label }: { label: string }) {
  return (
    <Link className="paper-card paper-card-show paper-explore-more" href="/watch/explore" data-f="">
      <span className="paper-thumb paper-thumb-show paper-explore-more-art" aria-hidden="true">
        <PlayerIcon name="plus" />
      </span>
      <span className="paper-card-meta">{label}</span>
    </Link>
  );
}
