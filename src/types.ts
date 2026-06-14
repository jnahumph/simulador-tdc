export type CreditCardInputs = {
  nombreTarjeta: string;
  saldoUsado: number;
  tasaAnual: number;
  cat?: number;
  pagoMinimo: number;
  pagoNoIntereses: number;
  pagoPersonalizado: number;
  comprasNuevasMensuales: number;
  comisionMensual: number;
  anualidad: number;
  pagosVariablesTexto: string;
  fechaCorte: string;
  fechaLimitePago: string;
};

export type AmortizationRow = {
  mes: number;
  saldoInicial: number;
  interesGenerado: number;
  comprasNuevas: number;
  cargosAdicionales: number;
  pagoAplicado: number;
  saldoFinal: number;
};

export type PaymentScenario = {
  id: "minimum" | "custom";
  label: string;
  monthlyPayment: number;
  monthsToPayOff: number;
  approximateYears: number;
  totalInterest: number;
  totalFees: number;
  totalPaid: number;
  rows: AmortizationRow[];
  isPaidOff: boolean;
  warnings: string[];
};

export type ScenarioComparisonResult = {
  minimumPayment: PaymentScenario;
  customPayment: PaymentScenario;
  interestDifferenceVsMinimum: number | null;
  savingsVsMinimum: number | null;
};
