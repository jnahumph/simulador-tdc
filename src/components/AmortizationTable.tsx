import type { AmortizationRow } from "../types";
import { formatCurrency } from "../utils/creditCardCalculator";

type AmortizationTableProps = {
  rows: AmortizationRow[];
};

export default function AmortizationTable({ rows }: AmortizationTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
      <div className="max-h-[520px] overflow-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-normal text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Mes</th>
              <th className="px-5 py-4 font-semibold">Saldo inicial</th>
              <th className="px-5 py-4 font-semibold">Interés generado</th>
              <th className="px-5 py-4 font-semibold">Compras nuevas</th>
              <th className="px-5 py-4 font-semibold">Cargos</th>
              <th className="px-5 py-4 font-semibold">Pago aplicado</th>
              <th className="px-5 py-4 font-semibold">Saldo final</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.mes} className="transition hover:bg-slate-50">
                <td className="px-5 py-3.5 font-semibold text-ink">{row.mes}</td>
                <td className="px-5 py-3.5 tabular-nums text-slate-700">{formatCurrency(row.saldoInicial)}</td>
                <td className="px-5 py-3.5 tabular-nums text-slate-700">{formatCurrency(row.interesGenerado)}</td>
                <td className="px-5 py-3.5 tabular-nums text-slate-700">{formatCurrency(row.comprasNuevas)}</td>
                <td className="px-5 py-3.5 tabular-nums text-slate-700">{formatCurrency(row.cargosAdicionales)}</td>
                <td className="px-5 py-3.5 font-medium tabular-nums text-slate-800">{formatCurrency(row.pagoAplicado)}</td>
                <td className="px-5 py-3.5 font-medium tabular-nums text-slate-800">{formatCurrency(row.saldoFinal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
