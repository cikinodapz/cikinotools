import { describe, expect, it } from 'vitest';
import { buildVCardQrPayload, buildWifiQrPayload } from './payload';

describe('qr-studio payload builders', () => {
  it('escapes special characters in Wi-Fi QR payload', () => {
    const payload = buildWifiQrPayload({
      ssid: 'Office;Main',
      password: 'p:ss\\word',
      encryption: 'WPA',
      hidden: true,
    });
    expect(payload).toBe('WIFI:T:WPA;S:Office\\;Main;P:p\\:ss\\\\word;H:true;;');
  });

  it('formats a valid vCard 3.0 payload', () => {
    const payload = buildVCardQrPayload({
      fullName: 'Raka Pratama',
      organization: 'Cikino Studio',
      phone: '+628123456789',
      email: 'raka@example.com',
      website: 'https://example.com',
    });
    expect(payload).toContain('BEGIN:VCARD');
    expect(payload).toContain('FN:Raka Pratama');
    expect(payload).toContain('END:VCARD');
  });
});
