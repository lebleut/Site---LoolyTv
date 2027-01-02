type Props = {
  href: string;
  label: string;
  tone?: 0 | 1 | 2 | 3 | 4;
  focusKey?: string;
};

export function TopicTile({ href, label, tone = 0, focusKey }: Props) {
  return (
    <a className={`paper-topic c${tone}`} href={href} data-f="" data-k={focusKey}>
      {label}
    </a>
  );
}
