import { describe, expect, it } from 'vitest';
import {
  buildUtmUrl,
  buildWhatsAppLink,
  cleanTrackingUrl,
  normalizePhoneNumber,
} from './logic';

describe('link-utm-builder logic', () => {
  it('normalizes local 08 numbers to 62 format', () => {
    expect(normalizePhoneNumber('0812-3456-7890')).toBe('6281234567890');
    expect(normalizePhoneNumber('+62 812 3456 7890')).toBe('6281234567890');
  });

  it('builds a WhatsApp link with encoded message', () => {
    expect(buildWhatsAppLink('08123456789', 'Halo admin, tanya produk')).toBe(
      'https://wa.me/628123456789?text=Halo%20admin%2C%20tanya%20produk',
    );
  });

  it('builds a UTM URL preserving existing parameters', () => {
    const { url, error } = buildUtmUrl({
      baseUrl: 'https://cikinotools.dev/qr?ref=top',
      source: 'github',
      medium: 'readme',
      campaign: 'v1_launch',
    });
    expect(error).toBeUndefined();
    expect(url).toContain('ref=top');
    expect(url).toContain('utm_source=github');
    expect(url).toContain('utm_campaign=v1_launch');
  });

  it('strips tracking parameters while keeping content query params', () => {
    const { result, error } = cleanTrackingUrl(
      'https://example.com/article?id=42&utm_source=twitter&fbclid=abc123&igsh=xyz',
    );
    expect(error).toBeUndefined();
    expect(result?.cleanedUrl).toBe('https://example.com/article?id=42');
    expect(result?.removedParams).toEqual(['utm_source', 'fbclid', 'igsh']);
  });
});
