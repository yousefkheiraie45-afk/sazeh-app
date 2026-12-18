/**
 * Persian numerals formatter
 */
const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianNum(input: number | string): string {
  return String(input).replace(/[0-9]/g, d => persianDigits[parseInt(d)]);
}

/**
 * Format currency in Toman with Persian numerals
 */
export function formatCurrency(amount: number): string {
  if (amount >= 1000000000) {
    const billion = amount / 1000000000;
    return toPersianNum(billion.toFixed(2)) + ' میلیارد تومان';
  } else if (amount >= 1000000) {
    const million = amount / 1000000;
    return toPersianNum(million.toFixed(1)) + ' میلیون تومان';
  } else if (amount >= 1000) {
    const thousand = amount / 1000;
    return toPersianNum(thousand.toFixed(1)) + ' هزار تومان';
  }
  return toPersianNum(amount) + ' تومان';
}

/**
 * Simple Jalali date formatter (approximation)
 * For production, use a proper Jalali library
 */
export function formatJalaliDate(dateStr: string): string {
  // If already in Jalali format, return as is
  if (dateStr.includes('/') && dateStr.split('/').length === 3) {
    return toPersianNum(dateStr);
  }
  return dateStr;
}

/**
 * Format progress percentage
 */
export function formatProgress(percent: number): string {
  return toPersianNum(percent.toFixed(1)) + '٪';
}

/**
 * Format area in square meters
 */
export function formatArea(area: number): string {
  return toPersianNum(area) + ' متر مربع';
}

/**
 * Format phone number
 */
export function formatPhone(phone: string): string {
  return toPersianNum(phone);
}

/**
 * Truncate text
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Format weight/mass
 */
export function formatMass(mass: number, unit: string = 'کیلوگرم'): string {
  if (mass >= 1000) {
    const ton = mass / 1000;
    return toPersianNum(ton.toFixed(1)) + ' تن';
  }
  return toPersianNum(mass) + ' ' + unit;
}
