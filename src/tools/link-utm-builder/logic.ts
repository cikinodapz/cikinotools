const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'fbclid',
  'gclid',
  'dclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'igshid',
  'igsh',
  'mc_cid',
  'mc_eid',
  'ref_src',
  'si',
  'spm',
  '_hsenc',
  '_hsmi',
  'vero_id',
]);

export interface UtmInput {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface CleanUrlResult {
  cleanedUrl: string;
  removedParams: string[];
}

export function normalizePhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const normalized = normalizePhoneNumber(phone);
  if (!normalized) {
    return '';
  }
  const trimmedMsg = message.trim();
  if (!trimmedMsg) {
    return `https://wa.me/${normalized}`;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(trimmedMsg)}`;
}

export function buildUtmUrl(input: UtmInput): { url: string; error?: string } {
  const raw = input.baseUrl.trim();
  if (!raw) {
    return { url: '' };
  }
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { url: '', error: 'Enter a valid web address such as https://example.com' };
  }

  const pairs: Array<[string, string | undefined]> = [
    ['utm_source', input.source],
    ['utm_medium', input.medium],
    ['utm_campaign', input.campaign],
    ['utm_term', input.term],
    ['utm_content', input.content],
  ];

  for (const [key, value] of pairs) {
    const trimmed = value?.trim();
    if (trimmed) {
      parsed.searchParams.set(key, trimmed);
    }
  }

  return { url: parsed.toString() };
}

export function cleanTrackingUrl(raw: string): { result?: CleanUrlResult; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {};
  }
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return { error: 'Enter a valid URL to strip tracking parameters.' };
  }

  const removedParams: string[] = [];
  const keys = Array.from(parsed.searchParams.keys());
  for (const key of keys) {
    const lower = key.toLowerCase();
    if (TRACKING_PARAMS.has(lower) || lower.startsWith('utm_')) {
      parsed.searchParams.delete(key);
      removedParams.push(key);
    }
  }

  return {
    result: {
      cleanedUrl: parsed.toString(),
      removedParams,
    },
  };
}
