import { useEffect, useMemo, useState } from "react";
import AmortizationTable from "./components/AmortizationTable";
import BalanceInterestChart from "./components/BalanceInterestChart";
import InputField from "./components/InputField";
import ResultsCard from "./components/ResultsCard";
import ScenarioComparison from "./components/ScenarioComparison";
import type { AmortizationRow, CreditCardInputs, PaymentScenario } from "./types";
import {
  compareScenarios,
  formatCurrency,
  formatPercent,
  parseVariablePayments,
} from "./utils/creditCardCalculator";

const STORAGE_KEY = "simulador-tdc-inputs-v2";

const exampleInputs: CreditCardInputs = {
  nombreTarjeta: "Tarjeta ejemplo",
  saldoUsado: 50000,
  tasaAnual: 65,
  cat: 85,
  pagoMinimo: 2500,
  pagoNoIntereses: 12000,
  pagoPersonalizado: 5000,
  comprasNuevasMensuales: 0,
  comisionMensual: 0,
  anualidad: 0,
  pagosVariablesTexto: "",
  fechaCorte: "",
  fechaLimitePago: "",
};

const numericFields: Array<keyof CreditCardInputs> = [
  "saldoUsado",
  "tasaAnual",
  "cat",
  "pagoMinimo",
  "pagoNoIntereses",
  "pagoPersonalizado",
  "comprasNuevasMensuales",
  "comisionMensual",
  "anualidad",
];

export default function App() {
  const [inputs, setInputs] = useState<CreditCardInputs>(() => loadSavedInputs());

  const variablePayments = useMemo(() => parseVariablePayments(inputs.pagosVariablesTexto), [inputs.pagosVariablesTexto]);
  const errors = useMemo(() => validateInputs(inputs, variablePayments.errors), [inputs, variablePayments.errors]);
  const scenarioResult = useMemo(() => compareScenarios(inputs), [inputs]);
  const customScenario = scenarioResult.customPayment;
  const minimumScenario = scenarioResult.minimumPayment;
  const hasBlockingErrors = Object.keys(errors).length > 0;
  const positiveNoInterestMessage =
    !hasBlockingErrors && inputs.pagoNoIntereses > 0 && inputs.pagoPersonalizado >= inputs.pagoNoIntereses;
  const allWarnings = hasBlockingErrors ? [] : [...minimumScenario.warnings, ...customScenario.warnings];

  const updateInput = (field: keyof CreditCardInputs, value: string) => {
    setInputs((current) => ({
      ...current,
      [field]: numericFields.includes(field) ? parseNumericField(field, value) : value,
    }));
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
  }, [inputs]);

  const recommendation = buildRecommendation(inputs, minimumScenario.isPaidOff, customScenario.isPaidOff);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-end">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-normal text-jade">Simulador TDC</p>
              <h1 className="mt-3 text-3xl font-bold tracking-normal text-white sm:text-4xl">
                Simulador de pago de tarjeta de crédito
              </h1>
              <p className="mt-4 text-base leading-7 text-slate-200 sm:text-lg">
                Calcula cuánto tiempo e intereses podrías pagar según tu forma de pago.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <HeaderMetric label="Saldo capturado" value={formatCurrency(inputs.saldoUsado)} />
              <HeaderMetric label="Pago mensual" value={formatCurrency(inputs.pagoPersonalizado)} />
              <HeaderMetric label="Tasa mensual" value={formatPercent(inputs.tasaAnual / 12)} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(320px,440px)_1fr] lg:gap-8 lg:px-8">
        <aside className="min-w-0 space-y-5 lg:sticky lg:top-5 lg:self-start">
          <section className="rounded-lg border border-teal-100 bg-skywash p-4 shadow-sm sm:p-5">
            <div className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-mint">
                i
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-ink">Aviso educativo</h2>
                <p className="mt-1 text-sm leading-6 text-slate-700">
              Este simulador es informativo. Para mayor precisión, usa los datos de tu estado de cuenta. Los bancos
              pueden calcular intereses con reglas específicas según fechas, saldos promedio, comisiones, promociones y
              movimientos.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-lift sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-normal text-mint">Datos manuales</p>
                <h2 className="mt-1 text-xl font-bold text-ink">Formulario de captura</h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">Captura los datos de tu estado de cuenta.</p>
              </div>
              <div className="rounded-lg border border-teal-100 bg-teal-50 px-3 py-2 text-right">
                <p className="text-xs font-semibold text-slate-500">Tasa mensual</p>
                <p className="text-sm font-bold text-mint">{formatPercent(inputs.tasaAnual / 12)}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <FormGroupTitle title="Tarjeta y saldo" description="Datos base para iniciar la simulación." />
              <InputField
                id="nombreTarjeta"
                label="Nombre de la tarjeta"
                value={inputs.nombreTarjeta}
                onChange={(value) => updateInput("nombreTarjeta", value)}
                placeholder="Ej. BBVA Azul, Plata Card, Nu, Stori"
                helpText="Lo encuentras en tu estado de cuenta o en la app de tu banco."
              />
              <InputField
                id="saldoUsado"
                label="Saldo usado actual"
                value={inputs.saldoUsado}
                onChange={(value) => updateInput("saldoUsado", value)}
                type="number"
                min={0}
                step={100}
                prefix="$"
                helpText="Es el saldo que actualmente debes o tienes utilizado en tu tarjeta."
                error={errors.saldoUsado}
              />
              <FormGroupTitle title="Costo del crédito" description="Tasas informativas tomadas del estado de cuenta." />
              <InputField
                id="tasaAnual"
                label="Tasa de interés anual ordinaria"
                value={inputs.tasaAnual}
                onChange={(value) => updateInput("tasaAnual", value)}
                type="number"
                min={0}
                step={0.01}
                suffix="%"
                helpText="Busca en tu estado de cuenta un campo como 'Tasa de interés anual ordinaria', 'Tasa ordinaria anual' o 'Tasa de interés'."
                error={errors.tasaAnual}
              />
              <InputField
                id="cat"
                label="CAT"
                value={inputs.cat ?? ""}
                onChange={(value) => updateInput("cat", value)}
                type="number"
                min={0}
                step={0.01}
                suffix="%"
                optional
                helpText="El CAT sirve como referencia del costo anual total del crédito. No se usará como cálculo principal de intereses, pero se mostrará como dato informativo."
                error={errors.cat}
              />
              <FormGroupTitle title="Pagos y uso futuro" description="Compara el mínimo contra el pago que quieres probar." />
              <InputField
                id="pagoMinimo"
                label="Pago mínimo"
                value={inputs.pagoMinimo}
                onChange={(value) => updateInput("pagoMinimo", value)}
                type="number"
                min={0}
                step={100}
                prefix="$"
                helpText="Aparece en tu estado de cuenta como 'Pago mínimo'."
                error={errors.pagoMinimo}
              />
              <InputField
                id="pagoNoIntereses"
                label="Pago para no generar intereses"
                value={inputs.pagoNoIntereses}
                onChange={(value) => updateInput("pagoNoIntereses", value)}
                type="number"
                min={0}
                step={100}
                prefix="$"
                helpText="Aparece como 'Pago para no generar intereses'. Si pagas este monto antes de la fecha límite, normalmente evitas intereses sobre compras del periodo."
                error={errors.pagoNoIntereses}
              />
              <InputField
                id="pagoPersonalizado"
                label="Pago mensual personalizado"
                value={inputs.pagoPersonalizado}
                onChange={(value) => updateInput("pagoPersonalizado", value)}
                type="number"
                min={0}
                step={100}
                prefix="$"
                helpText="Es el monto que tú quieres probar pagar cada mes."
                error={errors.pagoPersonalizado}
              />
              <InputField
                id="comprasNuevasMensuales"
                label="Compras nuevas mensuales"
                value={inputs.comprasNuevasMensuales}
                onChange={(value) => updateInput("comprasNuevasMensuales", value)}
                type="number"
                min={0}
                step={100}
                prefix="$"
                helpText="Si planeas seguir usando la tarjeta cada mes, captura un aproximado. Si quieres simular que ya no la usarás, déjalo en 0."
                error={errors.comprasNuevasMensuales}
              />
              <InputField
                id="comisionMensual"
                label="Comisiones mensuales"
                value={inputs.comisionMensual}
                onChange={(value) => updateInput("comisionMensual", value)}
                type="number"
                min={0}
                step={50}
                prefix="$"
                helpText="Incluye cargos fijos mensuales que quieras considerar, como administración o seguros."
                error={errors.comisionMensual}
              />
              <InputField
                id="anualidad"
                label="Anualidad"
                value={inputs.anualidad}
                onChange={(value) => updateInput("anualidad", value)}
                type="number"
                min={0}
                step={100}
                prefix="$"
                helpText="Se agrega cada 12 meses dentro de la simulación. Déjala en 0 si no aplica."
                error={errors.anualidad}
              />
              <VariablePaymentsField
                value={inputs.pagosVariablesTexto}
                onChange={(value) => updateInput("pagosVariablesTexto", value)}
                error={errors.pagosVariablesTexto}
              />
              <FormGroupTitle title="Fechas del estado de cuenta" description="Por ahora se muestran como referencia." />
              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  id="fechaCorte"
                  label="Fecha de corte"
                  value={inputs.fechaCorte}
                  onChange={(value) => updateInput("fechaCorte", value)}
                  type="date"
                  helpText="La encuentras en tu estado de cuenta."
                />
                <InputField
                  id="fechaLimitePago"
                  label="Fecha límite de pago"
                  value={inputs.fechaLimitePago}
                  onChange={(value) => updateInput("fechaLimitePago", value)}
                  type="date"
                  helpText="Es la fecha máxima para pagar."
                />
              </div>
            </div>
          </section>
        </aside>

        <div className="min-w-0 space-y-6 lg:space-y-8">
          {hasBlockingErrors ? (
            <section className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800 shadow-sm sm:p-5">
              <div className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-red-700">
                  !
                </span>
                <p>Revisa los campos marcados para generar una simulación confiable.</p>
              </div>
            </section>
          ) : null}

          {allWarnings.length > 0 ? (
            <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 shadow-sm sm:p-5">
              <div className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-coral">
                  !
                </span>
                <div className="space-y-1">
                  {[...new Set(allWarnings)].map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {positiveNoInterestMessage ? (
            <section className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-900 shadow-sm sm:p-5">
              <div className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-mint">
                  +
                </span>
                <p>Este pago podría ayudarte a evitar intereses del periodo si lo realizas antes de la fecha límite de pago.</p>
              </div>
            </section>
          ) : null}

          {hasBlockingErrors ? (
            <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
              <p className="text-xs font-bold uppercase tracking-normal text-mint">Resultados</p>
              <h2 className="mt-1 text-2xl font-bold text-ink">Simulación pendiente</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Corrige los campos marcados para calcular resultados, comparar escenarios y generar la tabla de
                amortización.
              </p>
            </section>
          ) : (
            <>
              <section>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-normal text-mint">Resultados</p>
                    <h2 className="mt-1 text-2xl font-bold text-ink">Resultados principales</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Escenario personalizado para {inputs.nombreTarjeta || "tu tarjeta"}.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
                    CAT informativo: <span className="font-semibold text-ink">{formatPercent(inputs.cat)}</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
                  <ResultsCard
                    title="Tiempo estimado para liquidar"
                    value={customScenario.isPaidOff ? `${customScenario.monthsToPayOff} meses` : "No se liquida"}
                    detail={
                      customScenario.isPaidOff
                        ? `${customScenario.approximateYears.toFixed(1)} años aproximados`
                        : "Prueba con un pago mayor o menos compras nuevas."
                    }
                    tone={customScenario.isPaidOff ? "success" : "warning"}
                  />
                  <ResultsCard
                    title="Intereses totales"
                    value={formatCurrency(customScenario.totalInterest)}
                    detail="Suma estimada de intereses ordinarios."
                  />
                  <ResultsCard
                    title="Total pagado"
                    value={formatCurrency(customScenario.totalPaid)}
                    detail="Incluye pagos aplicados durante la simulación."
                  />
                  <ResultsCard
                    title="Cargos totales"
                    value={formatCurrency(customScenario.totalFees)}
                    detail="Comisiones mensuales y anualidad simuladas."
                  />
                  <ResultsCard
                    title="Ahorro vs pago mínimo"
                    value={
                      scenarioResult.savingsVsMinimum === null
                        ? "No disponible"
                        : formatCurrency(scenarioResult.savingsVsMinimum)
                    }
                    detail={buildSavingsDetail(scenarioResult.interestDifferenceVsMinimum)}
                    tone={scenarioResult.savingsVsMinimum ? "success" : "default"}
                  />
                </div>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-normal text-mint">Exportar</p>
                    <h2 className="mt-1 text-xl font-bold text-ink">Lleva tu simulación</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Descarga la amortización o genera una vista imprimible para guardar como PDF.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => downloadCsv(customScenario.rows, inputs.nombreTarjeta)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-mint hover:text-mint"
                    >
                      Descargar CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => printPdfReport(inputs, customScenario)}
                      className="rounded-lg bg-mint px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
                    >
                      Guardar PDF
                    </button>
                  </div>
                </div>
              </section>

              <BalanceInterestChart rows={customScenario.rows} />

              <section>
                <SectionHeading
                  eyebrow="Escenarios"
                  title="Comparador de escenarios"
                  description={`El pago para no generar intereses se muestra como referencia: ${formatCurrency(
                    inputs.pagoNoIntereses,
                  )}.`}
                />
                <div className="mt-5">
                  <ScenarioComparison scenarios={[minimumScenario, customScenario]} />
                </div>
              </section>

              <section>
                <SectionHeading
                  eyebrow="Mes a mes"
                  title="Tabla mensual de amortización"
                  description="Detalle del escenario con pago personalizado."
                />
                <div className="mt-5">
                  <AmortizationTable rows={customScenario.rows} />
                </div>
              </section>

              <section className="rounded-lg border border-teal-100 bg-white p-5 shadow-soft sm:p-6">
                <div className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-mint">
                    +
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-normal text-mint">Siguiente acción</p>
                    <h2 className="mt-1 text-xl font-bold text-ink">Recomendación simple</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{recommendation}</p>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function HeaderMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/10 p-3 shadow-sm backdrop-blur sm:p-4">
      <p className="text-xs font-semibold uppercase tracking-normal text-slate-300">{label}</p>
      <p className="mt-1 text-lg font-bold tracking-normal text-white sm:text-xl">{value}</p>
    </div>
  );
}

function FormGroupTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="border-t border-slate-100 pt-5 first:border-t-0 first:pt-0">
      <p className="text-sm font-bold text-ink">{title}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-normal text-mint">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-bold text-ink">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function VariablePaymentsField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <div className="block">
      <label htmlFor="pagosVariablesTexto" className="text-sm font-semibold text-ink">
        Pagos variables por mes
      </label>
      <textarea
        id="pagosVariablesTexto"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={"Ej. 3:8000\n6:12000"}
        aria-invalid={Boolean(error)}
        aria-describedby="pagosVariablesTexto-help"
        className={`mt-2 min-h-28 w-full resize-y rounded-lg border bg-white px-3.5 py-3.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-mint focus:ring-4 focus:ring-teal-100 ${
          error ? "border-red-400" : "border-slate-300"
        }`}
      />
      <span id="pagosVariablesTexto-help" className="mt-2 block text-xs leading-5 text-slate-500">
        Opcional. Usa una línea por pago especial con formato mes:monto. Estos montos sustituyen el pago personalizado
        en ese mes.
      </span>
      {error ? <span className="mt-1 block text-sm font-medium text-red-700">{error}</span> : null}
    </div>
  );
}

function validateInputs(
  inputs: CreditCardInputs,
  variablePaymentErrors: string[],
): Partial<Record<keyof CreditCardInputs, string>> {
  const errors: Partial<Record<keyof CreditCardInputs, string>> = {};

  if (inputs.saldoUsado <= 0) {
    errors.saldoUsado = "El saldo usado debe ser mayor a 0.";
  }

  if (inputs.tasaAnual < 0) {
    errors.tasaAnual = "La tasa anual no puede ser menor a 0.";
  }

  if (inputs.pagoPersonalizado <= 0) {
    errors.pagoPersonalizado = "El pago personalizado debe ser mayor a 0.";
  }

  if (inputs.pagoMinimo <= 0) {
    errors.pagoMinimo = "El pago mínimo debe ser mayor a 0 para comparar escenarios.";
  }

  if (inputs.pagoNoIntereses < 0) {
    errors.pagoNoIntereses = "El pago para no generar intereses no puede ser negativo.";
  }

  if (inputs.comprasNuevasMensuales < 0) {
    errors.comprasNuevasMensuales = "Las compras nuevas no pueden ser negativas.";
  }

  if (inputs.comisionMensual < 0) {
    errors.comisionMensual = "Las comisiones mensuales no pueden ser negativas.";
  }

  if (inputs.anualidad < 0) {
    errors.anualidad = "La anualidad no puede ser negativa.";
  }

  if (inputs.cat !== undefined && inputs.cat < 0) {
    errors.cat = "El CAT no puede ser negativo.";
  }

  if (variablePaymentErrors.length > 0) {
    errors.pagosVariablesTexto = variablePaymentErrors[0];
  }

  numericFields.forEach((field) => {
    const value = inputs[field];
    if (typeof value === "number" && !Number.isFinite(value)) {
      errors[field] = "Captura un número válido.";
    }
  });

  return errors;
}

function loadSavedInputs(): CreditCardInputs {
  try {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    if (!savedValue) {
      return exampleInputs;
    }

    return {
      ...exampleInputs,
      ...JSON.parse(savedValue),
    };
  } catch {
    return exampleInputs;
  }
}

function parseNumericField(field: keyof CreditCardInputs, value: string): number | undefined {
  if (value === "") {
    return field === "cat" ? undefined : 0;
  }

  return Number(value);
}

function buildRecommendation(inputs: CreditCardInputs, minimumPaidOff: boolean, customPaidOff: boolean): string {
  if (inputs.comprasNuevasMensuales > 0) {
    return "Si sigues usando la tarjeta cada mes, tu tiempo de liquidación puede aumentar.";
  }

  if (customPaidOff && (!minimumPaidOff || inputs.pagoPersonalizado > inputs.pagoMinimo)) {
    return "Tu pago personalizado reduce la deuda más rápido que el pago mínimo.";
  }

  return "Aumentar tu pago mensual puede reducir significativamente los intereses.";
}

function buildSavingsDetail(interestDifferenceVsMinimum: number | null): string {
  if (interestDifferenceVsMinimum === null) {
    return "Disponible cuando ambos escenarios se liquidan.";
  }

  if (interestDifferenceVsMinimum < 0) {
    return `Pagarías ${formatCurrency(Math.abs(interestDifferenceVsMinimum))} más en intereses que con el mínimo.`;
  }

  if (interestDifferenceVsMinimum === 0) {
    return "El pago personalizado no reduce intereses frente al mínimo.";
  }

  return "Comparación por intereses evitados.";
}

function downloadCsv(rows: AmortizationRow[], cardName: string) {
  const headers = [
    "Mes",
    "Saldo inicial",
    "Interés generado",
    "Compras nuevas",
    "Cargos adicionales",
    "Pago aplicado",
    "Saldo final",
  ];
  const csvRows = rows.map((row) => [
    row.mes,
    row.saldoInicial,
    row.interesGenerado,
    row.comprasNuevas,
    row.cargosAdicionales,
    row.pagoAplicado,
    row.saldoFinal,
  ]);
  const csv = [headers, ...csvRows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${slugify(cardName || "simulador-tdc")}-amortizacion.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function printPdfReport(inputs: CreditCardInputs, scenario: PaymentScenario) {
  const reportWindow = window.open("", "_blank");
  if (!reportWindow) {
    window.print();
    return;
  }

  const rows = scenario.rows
    .slice(0, 120)
    .map(
      (row) => `
        <tr>
          <td>${row.mes}</td>
          <td>${formatCurrency(row.saldoInicial)}</td>
          <td>${formatCurrency(row.interesGenerado)}</td>
          <td>${formatCurrency(row.cargosAdicionales)}</td>
          <td>${formatCurrency(row.pagoAplicado)}</td>
          <td>${formatCurrency(row.saldoFinal)}</td>
        </tr>
      `,
    )
    .join("");

  reportWindow.document.write(`
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <title>Simulador TDC - Reporte</title>
        <style>
          body { font-family: Arial, sans-serif; color: #10201d; margin: 32px; }
          h1 { margin-bottom: 4px; }
          .muted { color: #64748b; }
          .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 24px 0; }
          .card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
          .label { color: #64748b; font-size: 12px; text-transform: uppercase; font-weight: 700; }
          .value { font-size: 18px; font-weight: 700; margin-top: 6px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border-bottom: 1px solid #e2e8f0; padding: 8px; text-align: left; }
          th { background: #f8fafc; color: #64748b; }
        </style>
      </head>
      <body>
        <h1>Simulador TDC</h1>
        <p class="muted">Reporte informativo para ${inputs.nombreTarjeta || "tarjeta capturada"}.</p>
        <div class="grid">
          <div class="card"><div class="label">Tiempo</div><div class="value">${scenario.isPaidOff ? `${scenario.monthsToPayOff} meses` : "No se liquida"}</div></div>
          <div class="card"><div class="label">Intereses</div><div class="value">${formatCurrency(scenario.totalInterest)}</div></div>
          <div class="card"><div class="label">Cargos</div><div class="value">${formatCurrency(scenario.totalFees)}</div></div>
          <div class="card"><div class="label">Total pagado</div><div class="value">${formatCurrency(scenario.totalPaid)}</div></div>
        </div>
        <h2>Amortización</h2>
        <p class="muted">Se muestran hasta 120 meses para mantener el PDF legible.</p>
        <table>
          <thead>
            <tr>
              <th>Mes</th>
              <th>Saldo inicial</th>
              <th>Interés</th>
              <th>Cargos</th>
              <th>Pago</th>
              <th>Saldo final</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <script>
          window.onload = () => {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  reportWindow.document.close();
}

function escapeCsvCell(value: string | number): string {
  const cell = String(value);
  return /[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
