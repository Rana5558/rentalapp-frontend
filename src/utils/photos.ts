/** Shared fallback when a listing has no usable photo. */
export const FALLBACK_SPACE_PHOTO =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80';

/** First usable photo URI, or a stock cover. */
export function spaceCoverPhoto(photos?: string[] | null): string {
  const first = photos?.find(
    (p) => typeof p === 'string' && p.trim().length > 8,
  );
  return first ?? FALLBACK_SPACE_PHOTO;
}

/** Rough byte size of a data-URI or string payload. */
export function estimatePhotoPayloadBytes(photos: string[]): number {
  return photos.reduce((sum, p) => {
    if (p.startsWith('data:')) {
      const i = p.indexOf(',');
      const b64 = i >= 0 ? p.slice(i + 1) : p;
      return sum + Math.floor((b64.length * 3) / 4);
    }
    return sum + p.length;
  }, 0);
}
