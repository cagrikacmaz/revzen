/** Survey request: validation and the WhatsApp message. Shared by the form script and the tests. */

export const FIELDS = ['name', 'phone', 'email', 'city', 'space', 'mount', 'size', 'message'] as const;
export type Field = (typeof FIELDS)[number];
export type RequestValues = Record<Field, string> & { consent: boolean };
export type ErrorKind = 'required' | 'phone' | 'email' | 'consent';
export type RequestErrors = Partial<Record<Field | 'consent', ErrorKind>>;

const REQUIRED: Field[] = ['name', 'phone', 'city', 'space', 'mount'];

/**
 * Accepts Turkish numbers (0532 123 45 67, 532 123 45 67, +90..., 0090...) and
 * international numbers written with + or 00.
 */
export function isPhone(value: string): boolean {
  if (!/^[+\d\s().-]+$/.test(value.trim())) return false;
  const compact = value.replace(/[\s().-]/g, '').replace(/^00/, '+');
  if (/^(?:\+?90|0)?[2-5]\d{9}$/.test(compact)) return true;
  return /^\+[1-9]\d{7,14}$/.test(compact) && !compact.startsWith('+90');
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export function validate(values: RequestValues): RequestErrors {
  const errors: RequestErrors = {};
  for (const f of REQUIRED) if (!values[f].trim()) errors[f] = 'required';
  if (!errors.phone && !isPhone(values.phone)) errors.phone = 'phone';
  if (values.email.trim() && !isEmail(values.email)) errors.email = 'email';
  if (!values.consent) errors.consent = 'consent';
  return errors;
}

export interface MessageLabels {
  intro: string;
  fields: Record<Field, string>;
  spaces: Record<string, string>;
  mounts: Record<string, string>;
}

/** Writes every filled field out as one readable message in the page language. */
export function composeMessage(values: RequestValues, labels: MessageLabels): string {
  const lines = FIELDS.filter((f) => values[f].trim()).map((f) => {
    const raw = values[f].trim();
    const shown = f === 'space' ? (labels.spaces[raw] ?? raw) : f === 'mount' ? (labels.mounts[raw] ?? raw) : raw;
    return `${labels.fields[f]}: ${shown}`;
  });
  return [labels.intro, '', ...lines].join('\n');
}
