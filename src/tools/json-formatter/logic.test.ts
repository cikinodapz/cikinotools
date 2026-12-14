import { describe, expect, it } from 'vitest';
import { csvToJsonArray, jsonArrayToCsv, parseAndFormatJson } from './logic';

describe('json-formatter logic', () => {
  it('formats and minifies valid JSON with stats', () => {
    const res = parseAndFormatJson('{"name":"cikinotools","tools":5}');
    expect(res.valid).toBe(true);
    expect(res.minified).toBe('{"name":"cikinotools","tools":5}');
    expect(res.stats?.type).toBe('object');
    expect(res.stats?.keysOrItems).toBe(2);
  });

  it('reports error for invalid JSON', () => {
    const res = parseAndFormatJson('{"broken": }');
    expect(res.valid).toBe(false);
    expect(res.error).toBeTruthy();
  });

  it('converts JSON array to CSV and back', () => {
    const input = JSON.stringify([
      { tool: 'QR Studio', engine: 'Rust' },
      { tool: 'Link Builder', engine: 'TypeScript' },
    ]);
    const csvRes = jsonArrayToCsv(input);
    expect(csvRes.error).toBeUndefined();
    expect(csvRes.csv).toBe('tool,engine\nQR Studio,Rust\nLink Builder,TypeScript');

    const backRes = csvToJsonArray(csvRes.csv!);
    expect(backRes.error).toBeUndefined();
    expect(JSON.parse(backRes.json!)).toEqual([
      { tool: 'QR Studio', engine: 'Rust' },
      { tool: 'Link Builder', engine: 'TypeScript' },
    ]);
  });
});
