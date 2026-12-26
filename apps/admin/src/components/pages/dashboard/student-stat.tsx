type StudentStatProps = { label: string; value: number; note?: string };

export const StudentStat = ({ label, value, note }: StudentStatProps) => (
  <div className="rounded-md bg-bg-subtle p-16">
    <dt className="text-12 text-text-secondary">{label}</dt>
    <dd className="mt-4 text-14 text-text-secondary">
      <span className="mr-2 font-heading text-28 font-bold text-text-primary">{value}</span>명
    </dd>
    {note && <dd className="mt-2 text-12 text-text-secondary">{note}</dd>}
  </div>
);
