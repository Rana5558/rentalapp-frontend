import type { PaymentSummary, PricingType, Space } from '@/src/types/models';

export const APP_CURRENCY = 'INR';

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

export function calcDurationHours(startTime: string, endTime: string): number {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (end <= start) return 0;
  return (end - start) / 60;
}

export function calcPaymentSummary(
  space: Pick<Space, 'price' | 'pricingType'>,
  durationHours: number,
): PaymentSummary {
  const basePrice =
    space.pricingType === 'daily'
      ? space.price * Math.max(1, Math.ceil(durationHours / 8))
      : space.price * durationHours;
  const serviceFee = Math.round(basePrice * 0.08);
  const totalPrice = Math.round(basePrice + serviceFee);
  return {
    basePrice: Math.round(basePrice),
    serviceFee,
    totalPrice,
    currency: APP_CURRENCY,
  };
}

export function formatMoney(amount: number, currency = APP_CURRENCY): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPriceLabel(price: number, pricingType: PricingType): string {
  return `${formatMoney(price)} / ${pricingType === 'hourly' ? 'hr' : 'day'}`;
}
