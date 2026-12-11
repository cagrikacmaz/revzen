import { product } from '../content/product';

/** WhatsApp link with a prefilled message, or null when no number is configured. */
export function whatsappUrl(message: string): string | null {
  const number = product.contact.whatsapp;
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}
