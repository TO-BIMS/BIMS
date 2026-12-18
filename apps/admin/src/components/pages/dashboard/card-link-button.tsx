export const CardLinkButton = ({ label }: { label: string }) => (
  <button
    type="button"
    className="flex shrink-0 items-center gap-4 rounded-sm border border-border-default px-10 py-4 text-12 font-bold text-text-link hover:bg-bg-subtle"
  >
    {label}
    <span aria-hidden="true">›</span>
  </button>
);
