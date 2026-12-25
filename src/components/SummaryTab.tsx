interface SummaryTabProps {
  items: string[];
}

export function SummaryTab({ items }: SummaryTabProps) {
  return (
    <div className="animate-fade-slide">
      <div className="flex items-baseline justify-between gap-4 pb-5 mb-2 border-b border-[#E4E7EC] dark:border-[#1E293B]">
        <h2 className="font-display font-semibold text-lg text-[#0F172A] dark:text-[#F1F5F9]">
          Key takeaways
        </h2>
        <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
          {items.length} points
        </span>
      </div>

      <ol className="divide-y divide-[#E4E7EC] dark:divide-[#1E293B]">
        {items.map((point, index) => (
          <li key={index} className="py-5 flex items-start gap-4 sm:gap-5">
            <span className="font-mono tabular-nums text-sm font-medium text-[#0369A1] dark:text-[#38BDF8] pt-0.5 shrink-0 w-7">
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className="text-[15.5px] sm:text-base leading-[1.65] text-[#1E293B] dark:text-[#E2E8F0] max-w-[70ch]">
              {point}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
