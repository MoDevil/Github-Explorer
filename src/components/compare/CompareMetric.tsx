import type { ReactNode } from "react";

interface CompareMetricProps {
  firstScore?: number;
  firstValue: ReactNode;
  index: number;
  label: ReactNode;
  secondScore?: number;
  secondValue: ReactNode;
}

export function CompareMetric({
  firstScore,
  firstValue,
  index,
  label,
  secondScore,
  secondValue,
}: CompareMetricProps) {
  const hasWinner = firstScore !== undefined && secondScore !== undefined && firstScore !== secondScore;
  const firstWins = hasWinner && firstScore > secondScore;
  const secondWins = hasWinner && secondScore > firstScore;

  return (
    <div
      className={`grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-4 text-sm ${
        index % 2 === 0 ? "bg-gray-900/70" : "bg-gray-950"
      }`}
    >
      <span className={`text-left ${firstWins ? "font-medium text-green-400" : "text-white"}`}>
        {firstValue}
      </span>
      <span className="text-center text-xs uppercase tracking-wide text-gray-500">{label}</span>
      <span className={`text-right ${secondWins ? "font-medium text-green-400" : "text-white"}`}>
        {secondValue}
      </span>
    </div>
  );
}
