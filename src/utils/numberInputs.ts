/** Digits only — allows empty string while typing. */
export function digitsOnly(value: string): string {
  return value.replace(/[^0-9]/g, '');
}

/** Digits + one optional decimal point — allows empty while typing. */
export function decimalOnly(value: string): string {
  const cleaned = value.replace(/[^0-9.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) return cleaned;
  return (
    cleaned.slice(0, firstDot + 1) +
    cleaned.slice(firstDot + 1).replace(/\./g, '')
  );
}

export function parsePositiveInt(
  value: string,
  fallback?: number,
): number | undefined {
  if (!value.trim()) return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) return undefined;
  return n;
}

export function parsePositiveNumber(
  value: string,
  fallback?: number,
): number | undefined {
  if (!value.trim()) return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return n;
}

/** Convert form draft number-as-text fields into API numbers. */
export function spaceDraftToApiNumbers(draft: {
  capacity: string;
  price: string;
  minimumDurationHours: string;
  latitude?: string;
  longitude?: string;
}) {
  const latitude = draft.latitude?.trim()
    ? Number(draft.latitude)
    : undefined;
  const longitude = draft.longitude?.trim()
    ? Number(draft.longitude)
    : undefined;
  const hasCoords =
    latitude != null &&
    longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  return {
    capacity: Number(draft.capacity),
    price: Number(draft.price),
    minimumDurationHours: Number(draft.minimumDurationHours),
    ...(hasCoords ? { latitude, longitude } : {}),
  };
}
