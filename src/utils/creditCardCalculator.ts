import type {
  AmortizationRow,
  CreditCardInputs,
  PaymentScenario,
  ScenarioComparisonResult,
} from "../types";

const MAX_SIMULATION_MONTHS = 600;
const MONEY_EPSILON = 0.005;

export function calculateMonthlyRate(annualRate: number): number {
  return annualRate / 12 / 100;
}

export function formatPayoffTime(scenario: PaymentScenario): string {
  if (!scenario.isPaidOff) {
    return "No se liquida en 600 meses";
  }

  return `${scenario.monthsToPayOff} meses (${scenario.approximateYears.toFixed(1)} años)`;
}

type SimulatePaymentScenarioParams = {
  label: string;
  id: PaymentScenario["id"];
  balance: number;
  annualRate: number;
  monthlyPayment: number;
  monthlyNewPurchases: number;
  monthlyFee: number;
  annualFee: number;
  variablePayments?: Record<number, number>;
};

export function simulatePaymentScenario({
  label,
  id,
  balance,
  annualRate,
  monthlyPayment,
  monthlyNewPurchases,
  monthlyFee,
  annualFee,
  variablePayments = {},
}: SimulatePaymentScenarioParams): PaymentScenario {
  const monthlyRate = calculateMonthlyRate(annualRate);
  const warnings: string[] = [];
  const rows: AmortizationRow[] = [];
  let outstandingBalance = Math.max(balance, 0);
  let totalInterest = 0;
  let totalFees = 0;
  let totalPaid = 0;

  if (!areFiniteNumbers(balance, annualRate, monthlyPayment, monthlyNewPurchases, monthlyFee, annualFee)) {
    warnings.push("Hay valores no válidos en este escenario. Revisa los campos capturados.");
    return buildScenarioResult({
      id,
      label,
      monthlyPayment,
      rows,
      totalInterest,
      totalFees,
      totalPaid,
      isPaidOff: false,
      warnings,
    });
  }

  if (
    balance <= 0 ||
    annualRate < 0 ||
    monthlyPayment <= 0 ||
    monthlyNewPurchases < 0 ||
    monthlyFee < 0 ||
    annualFee < 0
  ) {
    warnings.push("Revisa saldo, tasa, pago mensual, compras nuevas y cargos adicionales para simular este escenario.");
    return buildScenarioResult({
      id,
      label,
      monthlyPayment,
      rows,
      totalInterest,
      totalFees,
      totalPaid,
      isPaidOff: false,
      warnings,
    });
  }

  const firstMonthInterest = outstandingBalance * monthlyRate;
  if (monthlyPayment <= firstMonthInterest) {
    warnings.push("Con este pago, tu deuda podría no bajar o tardar demasiado en liquidarse.");
  }

  if (monthlyNewPurchases > 0 && monthlyPayment <= firstMonthInterest + monthlyNewPurchases + monthlyFee) {
    warnings.push(
      "Tu pago mensual no cubre intereses, compras nuevas y cargos del primer mes; el saldo podría crecer.",
    );
  }

  for (let month = 1; month <= MAX_SIMULATION_MONTHS && outstandingBalance > MONEY_EPSILON; month += 1) {
    const initialBalance = outstandingBalance;
    const monthlyInterest = initialBalance * monthlyRate;
    const additionalFees = monthlyFee + (annualFee > 0 && month % 12 === 0 ? annualFee : 0);
    const scheduledPayment = variablePayments[month] ?? monthlyPayment;
    const balanceWithInterest = initialBalance + monthlyInterest + monthlyNewPurchases + additionalFees;
    const appliedPayment = Math.min(scheduledPayment, balanceWithInterest);
    const endingBalance = Math.max(balanceWithInterest - appliedPayment, 0);

    rows.push({
      mes: month,
      saldoInicial: roundMoney(initialBalance),
      interesGenerado: roundMoney(monthlyInterest),
      comprasNuevas: roundMoney(monthlyNewPurchases),
      cargosAdicionales: roundMoney(additionalFees),
      pagoAplicado: roundMoney(appliedPayment),
      saldoFinal: roundMoney(endingBalance),
    });

    totalInterest += monthlyInterest;
    totalFees += additionalFees;
    totalPaid += appliedPayment;
    outstandingBalance = endingBalance <= MONEY_EPSILON ? 0 : endingBalance;
  }

  const isPaidOff = outstandingBalance <= 0;
  if (!isPaidOff) {
    warnings.push(
      "Con estos datos, la deuda no se liquida en un plazo razonable. Prueba aumentando tu pago mensual o reduciendo nuevas compras.",
    );
  }

  return buildScenarioResult({
    id,
    label,
    monthlyPayment,
    rows,
    totalInterest,
    totalFees,
    totalPaid,
    isPaidOff,
    warnings,
  });
}

export function compareScenarios(inputs: CreditCardInputs): ScenarioComparisonResult {
  const minimumPayment = simulatePaymentScenario({
    id: "minimum",
    label: "Pago mínimo",
    balance: inputs.saldoUsado,
    annualRate: inputs.tasaAnual,
    monthlyPayment: inputs.pagoMinimo,
    monthlyNewPurchases: inputs.comprasNuevasMensuales,
    monthlyFee: inputs.comisionMensual,
    annualFee: inputs.anualidad,
  });

  const customPayment = simulatePaymentScenario({
    id: "custom",
    label: "Pago personalizado",
    balance: inputs.saldoUsado,
    annualRate: inputs.tasaAnual,
    monthlyPayment: inputs.pagoPersonalizado,
    monthlyNewPurchases: inputs.comprasNuevasMensuales,
    monthlyFee: inputs.comisionMensual,
    annualFee: inputs.anualidad,
    variablePayments: parseVariablePayments(inputs.pagosVariablesTexto).payments,
  });

  const interestDifferenceVsMinimum =
    minimumPayment.isPaidOff && customPayment.isPaidOff
      ? minimumPayment.totalInterest - customPayment.totalInterest
      : null;

  return {
    minimumPayment,
    customPayment,
    interestDifferenceVsMinimum,
    savingsVsMinimum:
      interestDifferenceVsMinimum === null ? null : Math.max(interestDifferenceVsMinimum, 0),
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value?: number): string {
  if (value === undefined || Number.isNaN(value)) {
    return "No capturado";
  }

  return new Intl.NumberFormat("es-MX", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export function parseVariablePayments(value: string): {
  payments: Record<number, number>;
  errors: string[];
} {
  const payments: Record<number, number> = {};
  const errors: string[] = [];
  const cleanValue = value.trim();

  if (!cleanValue) {
    return { payments, errors };
  }

  cleanValue
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
    .forEach((item) => {
      const match = item.match(/^(\d+)\s*[:=]\s*(\d+(?:\.\d+)?)$/);

      if (!match) {
        errors.push(`No pude leer "${item}". Usa formato mes:monto, por ejemplo 3:8000.`);
        return;
      }

      const month = Number(match[1]);
      const payment = Number(match[2]);

      if (!Number.isInteger(month) || month < 1 || month > MAX_SIMULATION_MONTHS || payment <= 0) {
        errors.push(`Revisa "${item}". El mes debe ser 1 a 600 y el pago mayor a 0.`);
        return;
      }

      payments[month] = payment;
    });

  return { payments, errors };
}

function buildScenarioResult({
  id,
  label,
  monthlyPayment,
  rows,
  totalInterest,
  totalFees,
  totalPaid,
  isPaidOff,
  warnings,
}: {
  id: PaymentScenario["id"];
  label: string;
  monthlyPayment: number;
  rows: AmortizationRow[];
  totalInterest: number;
  totalFees: number;
  totalPaid: number;
  isPaidOff: boolean;
  warnings: string[];
}): PaymentScenario {
  const monthsToPayOff = isPaidOff ? rows.length : MAX_SIMULATION_MONTHS;

  return {
    id,
    label,
    monthlyPayment,
    monthsToPayOff,
    approximateYears: monthsToPayOff / 12,
    totalInterest: roundMoney(totalInterest),
    totalFees: roundMoney(totalFees),
    totalPaid: roundMoney(totalPaid),
    rows,
    isPaidOff,
    warnings,
  };
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function areFiniteNumbers(...values: number[]): boolean {
  return values.every((value) => Number.isFinite(value));
}
