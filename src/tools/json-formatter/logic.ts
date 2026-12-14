export interface JsonValidationResult {
  valid: boolean;
  formatted?: string;
  minified?: string;
  error?: string;
  stats?: {
    type: string;
    keysOrItems: number;
    bytes: number;
  };
}

export function parseAndFormatJson(raw: string, indent = 2): JsonValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false };
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const formatted = JSON.stringify(parsed, null, indent);
    const minified = JSON.stringify(parsed);

    let type: string = typeof parsed;
    let keysOrItems = 0;
    if (Array.isArray(parsed)) {
      type = 'array';
      keysOrItems = parsed.length;
    } else if (parsed === null) {
      type = 'null';
    } else if (typeof parsed === 'object') {
      type = 'object';
      keysOrItems = Object.keys(parsed as Record<string, unknown>).length;
    }

    return {
      valid: true,
      formatted,
      minified,
      stats: {
        type,
        keysOrItems,
        bytes: new TextEncoder().encode(trimmed).length,
      },
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax',
    };
  }
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function jsonArrayToCsv(raw: string): { csv?: string; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Invalid JSON syntax' };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { error: 'JSON to CSV requires a non-empty array of objects.' };
  }

  const headers: string[] = [];
  const headerSet = new Set<string>();
  for (const item of parsed) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      return { error: 'Every item in the JSON array must be an object.' };
    }
    for (const key of Object.keys(item as Record<string, unknown>)) {
      if (!headerSet.has(key)) {
        headerSet.add(key);
        headers.push(key);
      }
    }
  }

  const rows = [headers.map(escapeCsvCell).join(',')];
  for (const item of parsed as Array<Record<string, unknown>>) {
    rows.push(headers.map((h) => escapeCsvCell(item[h])).join(','));
  }

  return { csv: rows.join('\n') };
}

export function csvToJsonArray(raw: string): { json?: string; error?: string } {
  const lines = raw
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return { error: 'CSV requires a header row and at least one data row.' };
  }

  const parseRow = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = parseRow(lines[0]);
  const records = lines.slice(1).map((line) => {
    const values = parseRow(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] ?? '';
    });
    return obj;
  });

  return { json: JSON.stringify(records, null, 2) };
}
