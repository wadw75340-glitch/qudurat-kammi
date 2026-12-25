const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * Converts Western digits (0-9) inside a string or number to Eastern Arabic numerals (٠-٩).
 */
export function toArabicDigits(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\d/g, (digit) => EASTERN_DIGITS[Number(digit)]);
}

/**
 * Converts Eastern Arabic numerals (٠-٩) back to Western digits for numeric parsing.
 */
export function toWesternDigits(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[٠-٩]/g, (digit) => String(EASTERN_DIGITS.indexOf(digit)));
}

/**
 * Formats seconds as MM:SS in Eastern Arabic numerals.
 */
export function formatTimerArabic(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${toArabicDigits(String(mins).padStart(2, '0'))}:${toArabicDigits(String(secs).padStart(2, '0'))}`;
}

/**
 * Formats a compact number (e.g., 12450 -> ١٢٬٤٥٠) using Arabic thousands separator.
 */
export function formatCountArabic(num) {
  const safe = Number(num) || 0;
  return toArabicDigits(safe.toLocaleString('en-US')).replace(/,/g, '٬');
}

/**
 * Formats percentage with Eastern Arabic numerals and Arabic percent symbol.
 */
export function formatPercentArabic(percent) {
  const rounded = Math.round(Number(percent) || 0);
  return `${toArabicDigits(rounded)}٪`;
}

/**
 * Formats a timestamp to a friendly Arabic date string.
 */
export function formatDateArabic(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return toArabicDigits(isoString || '');
  }
}

export const OPTION_LETTERS = ['أ', 'ب', 'ج', 'د'];
