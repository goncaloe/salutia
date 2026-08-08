const PERIODS_PER_YEAR: Record<string, number> = { ME: 12, TR: 4, SE: 2, AN: 1 };

const PERIOD_LABEL: Record<string, string> = {
  ME: 'mensalidades',
  TR: 'trimestralidades',
  SE: 'semestralidades',
  AN: 'anualidades',
};

export function periodsPerYear(paymentInterval: string | null): number {
  return (paymentInterval && PERIODS_PER_YEAR[paymentInterval]) || 1;
}

export function periodLabel(paymentInterval: string | null): string {
  return (paymentInterval && PERIOD_LABEL[paymentInterval]) || 'pagamentos';
}

export function annualValue(price: number | null, paymentInterval: string | null): number {
  return (price ?? 0) * periodsPerYear(paymentInterval);
}
