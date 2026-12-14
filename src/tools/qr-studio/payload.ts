export type QrMode = 'text' | 'wifi' | 'whatsapp' | 'vcard';

export interface WifiPayload {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardPayload {
  fullName: string;
  organization: string;
  phone: string;
  email: string;
  website: string;
}

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function buildWifiQrPayload(wifi: WifiPayload): string {
  const ssid = wifi.ssid.trim();
  if (!ssid) {
    return '';
  }
  const enc = wifi.encryption;
  const pass = enc === 'nopass' ? '' : escapeWifiField(wifi.password);
  const hidden = wifi.hidden ? 'H:true;' : '';
  return `WIFI:T:${enc};S:${escapeWifiField(ssid)};P:${pass};${hidden};`;
}

export function buildVCardQrPayload(card: VCardPayload): string {
  const name = card.fullName.trim();
  if (!name && !card.phone.trim() && !card.email.trim()) {
    return '';
  }
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  if (name) {
    lines.push(`FN:${name}`);
    lines.push(`N:${name};;;;`);
  }
  if (card.organization.trim()) {
    lines.push(`ORG:${card.organization.trim()}`);
  }
  if (card.phone.trim()) {
    lines.push(`TEL;TYPE=CELL:${card.phone.trim()}`);
  }
  if (card.email.trim()) {
    lines.push(`EMAIL:${card.email.trim()}`);
  }
  if (card.website.trim()) {
    lines.push(`URL:${card.website.trim()}`);
  }
  lines.push('END:VCARD');
  return lines.join('\n');
}
