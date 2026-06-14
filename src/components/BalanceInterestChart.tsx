import type { AmortizationRow } from "../types";
import { formatCurrency } from "../utils/creditCardCalculator";

type BalanceInterestChartProps = {
  rows: AmortizationRow[];
};

export default function BalanceInterestChart({ rows }: BalanceInterestChartProps) {
  if (rows.length === 0) {
    return null;
  }

  const sampledRows = sampleRows(rows, 72);
  const cumulativeInterest = buildCumulativeInterest(rows, sampledRows);
  const maxValue = Math.max(
    ...sampledRows.map((row) => row.saldoFinal),
    ...cumulativeInterest,
    1,
  );
  const balancePath = buildPath(sampledRows.map((row) => row.saldoFinal), maxValue);
  const interestPath = buildPath(cumulativeInterest, maxValue);
  const lastRow = rows[rows.length - 1];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-normal text-mint">Visual</p>
          <h2 className="mt-1 text-2xl font-bold text-ink">Saldo vs intereses</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Evolución del saldo final y los intereses acumulados del escenario personalizado.
          </p>
        </div>
        <div className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Último mes: <span className="font-semibold text-ink">{lastRow.mes}</span>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-slate-100 bg-slate-50 p-4">
        <svg viewBox="0 0 640 260" className="h-64 w-full" role="img" aria-label="Gráfica de saldo e intereses">
          <line x1="40" y1="20" x2="40" y2="220" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="40" y1="220" x2="620" y2="220" stroke="#cbd5e1" strokeWidth="1" />
          <path d={balancePath} fill="none" stroke="#0f766e" strokeLinecap="round" strokeWidth="4" />
          <path d={interestPath} fill="none" stroke="#c2410c" strokeLinecap="round" strokeWidth="4" />
          <text x="40" y="246" fill="#64748b" fontSize="12">
            Mes 1
          </text>
          <text x="560" y="246" fill="#64748b" fontSize="12">
            Mes {lastRow.mes}
          </text>
          <text x="46" y="34" fill="#64748b" fontSize="12">
            {formatCurrency(maxValue)}
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-mint" />
            Saldo final
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-coral" />
            Intereses acumulados
          </span>
        </div>
      </div>
    </section>
  );
}

function sampleRows(rows: AmortizationRow[], maxPoints: number): AmortizationRow[] {
  if (rows.length <= maxPoints) {
    return rows;
  }

  const step = (rows.length - 1) / (maxPoints - 1);
  return Array.from({ length: maxPoints }, (_, index) => rows[Math.round(index * step)]);
}

function buildCumulativeInterest(rows: AmortizationRow[], sampledRows: AmortizationRow[]): number[] {
  let total = 0;
  const cumulativeByMonth = new Map<number, number>();

  rows.forEach((row) => {
    total += row.interesGenerado;
    cumulativeByMonth.set(row.mes, total);
  });

  return sampledRows.map((row) => cumulativeByMonth.get(row.mes) ?? total);
}

function buildPath(values: number[], maxValue: number): string {
  const width = 580;
  const height = 200;
  const offsetX = 40;
  const offsetY = 20;
  const lastIndex = Math.max(values.length - 1, 1);

  return values
    .map((value, index) => {
      const x = offsetX + (index / lastIndex) * width;
      const y = offsetY + height - (value / maxValue) * height;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}
