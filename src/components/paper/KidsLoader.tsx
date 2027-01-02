export function KidsLoader({ label }: { label: string }) {
  return (
    <div className="paper-loader" role="status">
      <span className="paper-loader-orbs" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{label}</span>
    </div>
  );
}
