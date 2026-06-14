import type { PaymentScenario } from "../types";
import { formatCurrency, formatPayoffTime } from "../utils/creditCardCalculator";

type ScenarioComparisonProps = {
  scenarios: PaymentScenario[];
};

export default function ScenarioComparison({ scenarios }: ScenarioComparisonProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Escenario</th>
              <th className="px-5 py-4 font-semibold">Pago mensual</th>
              <th className="px-5 py-4 font-semibold">Tiempo para liquidar</th>
              <th className="px-5 py-4 font-semibold">Intereses</th>
              <th className="px-5 py-4 font-semibold">Total pagado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scenarios.map((scenario) => (
              <tr key={scenario.id} className="align-top transition hover:bg-slate-50">
                <td className="px-5 py-4 font-semibold text-ink">{scenario.label}</td>
                <td className="px-5 py-4 font-medium tabular-nums text-slate-700">{formatCurrency(scenario.monthlyPayment)}</td>
                <td className="px-5 py-4 text-slate-700">{formatPayoffTime(scenario)}</td>
                <td className="px-5 py-4 tabular-nums text-slate-700">{formatCurrency(scenario.totalInterest)}</td>
                <td className="px-5 py-4 tabular-nums text-slate-700">{formatCurrency(scenario.totalPaid)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
