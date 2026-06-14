type ResultsCardProps = {
  title: string;
  value: string;
  detail?: string;
  tone?: "default" | "success" | "warning";
};

const toneStyles = {
  default: "border-slate-200 bg-white before:bg-slate-300",
  success: "border-teal-200 bg-teal-50 before:bg-mint",
  warning: "border-amber-200 bg-amber-50 before:bg-coral",
};

export default function ResultsCard({ title, value, detail, tone = "default" }: ResultsCardProps) {
  return (
    <article
      className={`relative flex min-h-44 min-w-0 flex-col justify-between rounded-lg border p-5 shadow-soft before:absolute before:left-0 before:top-0 before:h-1 before:w-full ${toneStyles[tone]}`}
    >
      <div className="min-w-0">
        <p className="max-w-48 text-sm font-semibold leading-6 text-slate-600">{title}</p>
        <p className="mt-3 max-w-full break-words text-[clamp(1.9rem,2.25vw,2.55rem)] font-bold leading-tight tracking-normal text-ink [overflow-wrap:anywhere]">
          {value}
        </p>
      </div>
      {detail ? <p className="mt-4 text-sm leading-6 text-slate-600">{detail}</p> : null}
    </article>
  );
}
