const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatSecondsBn(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const paddedSecs = secs < 10 ? `0${secs}` : `${secs}`;
  return `${toBengaliNumber(mins)}:${toBengaliNumber(paddedSecs)}`;
}

export function getAudienceLabel(audience: 'all' | 'professionals' | 'regional'): string {
  switch (audience) {
    case 'all':
      return 'সকল সদস্যের জন্য';
    case 'professionals':
      return 'যাচাইকৃত পেশাজীবীদের জন্য';
    case 'regional':
      return 'আঞ্চলিক ফোরাম';
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'স';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[parts.length - 1][0]}`;
}
