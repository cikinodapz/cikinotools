import { useMemo, useState } from 'react';
import { CopyIcon, DownloadIcon } from '@/components/ui/Icons';
import { useClipboard } from '@/hooks/useClipboard';
import { csvToJsonArray, jsonArrayToCsv, parseAndFormatJson } from './logic';

type FormatterMode = 'format' | 'json-to-csv' | 'csv-to-json';

const SAMPLE_JSON = JSON.stringify(
  [
    { id: 1, tool: 'QR Code Studio', engine: 'Rust/Wasm', offline: true },
    { id: 2, tool: 'Image Optimizer', engine: 'Rust/Wasm', offline: true },
    { id: 3, tool: 'Link & WA Builder', engine: 'TypeScript', offline: true },
  ],
  null,
  2,
);

const SAMPLE_CSV = 'id,tool,engine,offline\n1,QR Code Studio,Rust/Wasm,true\n2,Image Optimizer,Rust/Wasm,true';

export default function JsonFormatterTool() {
  const [mode, setMode] = useState<FormatterMode>('format');
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<number>(2);
  const [minify, setMinify] = useState<boolean>(false);
  const { copiedKey, copyError, copy } = useClipboard();

  const outcome = useMemo(() => {
    if (!input.trim()) {
      return { output: '', error: undefined, meta: undefined };
    }
    if (mode === 'format') {
      const res = parseAndFormatJson(input, indent);
      if (!res.valid) {
        return { output: '', error: res.error, meta: undefined };
      }
      return {
        output: minify ? (res.minified ?? '') : (res.formatted ?? ''),
        error: undefined,
        meta: res.stats,
      };
    }
    if (mode === 'json-to-csv') {
      const res = jsonArrayToCsv(input);
      return { output: res.csv ?? '', error: res.error, meta: undefined };
    }
    const res = csvToJsonArray(input);
    return { output: res.json ?? '', error: res.error, meta: undefined };
  }, [input, mode, indent, minify]);

  const loadSample = () => {
    setInput(mode === 'csv-to-json' ? SAMPLE_CSV : SAMPLE_JSON);
  };

  const downloadOutput = () => {
    if (!outcome.output) return;
    const isCsv = mode === 'json-to-csv';
    const blob = new Blob([outcome.output], {
      type: isCsv ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isCsv ? 'cikinotools-export.csv' : 'cikinotools-formatted.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
          04 · Data & Text · TypeScript
        </p>
        <h1 className="heading-fluid mt-1.5 font-bold" style={{ color: 'var(--text-primary)' }}>
          JSON & CSV Formatter
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--text-secondary)' }}>
          Validate, pretty-print, or minify JSON payloads, and convert tabular arrays between JSON
          and CSV without uploading sensitive data.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Formatter mode">
          {(
            [
              { id: 'format', label: 'Format & validate JSON' },
              { id: 'json-to-csv', label: 'JSON array to CSV' },
              { id: 'csv-to-json', label: 'CSV to JSON' },
            ] as const
          ).map((item) => {
            const selected = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMode(item.id)}
                className="min-h-[44px] rounded-[4px] border px-4 text-sm font-medium nav-item-transition"
                style={{
                  backgroundColor: selected ? 'var(--text-primary)' : 'var(--bg-surface)',
                  color: selected ? 'var(--bg-surface)' : 'var(--text-primary)',
                  borderColor: selected ? 'var(--text-primary)' : 'var(--border-control)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={loadSample} className="btn-secondary text-sm">
            Load sample
          </button>
          <button
            type="button"
            disabled={!input}
            onClick={() => setInput('')}
            className="btn-secondary text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {mode === 'format' && (
        <div className="workbench-panel flex flex-wrap items-center gap-4 px-5 py-3">
          <div className="flex items-center gap-2">
            <label htmlFor="json-indent" className="text-sm font-medium">
              Indentation
            </label>
            <select
              id="json-indent"
              value={indent}
              disabled={minify}
              onChange={(e) => setIndent(Number(e.target.value))}
              className="field-input w-auto py-1.5 text-sm"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>
          <label htmlFor="json-minify" className="flex min-h-[44px] items-center gap-2 text-sm">
            <input
              id="json-minify"
              type="checkbox"
              checked={minify}
              onChange={(e) => setMinify(e.target.checked)}
              className="h-4 w-4"
            />
            <span>Minify output (single line)</span>
          </label>
          {outcome.meta && (
            <span className="ml-auto font-mono text-xs" style={{ color: 'var(--success)' }}>
              Valid {outcome.meta.type} · {outcome.meta.keysOrItems} entries · {outcome.meta.bytes}{' '}
              bytes
            </span>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="workbench-panel flex flex-col p-5">
          <label htmlFor="json-raw-input" className="field-label">
            {mode === 'csv-to-json' ? 'CSV input' : 'JSON input'}
          </label>
          <textarea
            id="json-raw-input"
            rows={14}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'csv-to-json'
                ? 'Paste CSV rows with a header line...'
                : 'Paste raw JSON here or click Load sample...'
            }
            className="field-input min-h-[280px] flex-1 font-mono text-sm"
          />
        </div>

        <div className="workbench-panel flex flex-col p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {mode === 'json-to-csv' ? 'CSV output' : 'Formatted JSON output'}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!outcome.output}
                onClick={() => copy(outcome.output, 'json-out')}
                className="btn-secondary text-sm"
                style={{ minHeight: '44px', padding: '0 0.75rem' }}
              >
                <CopyIcon size={15} />
                {copiedKey === 'json-out' ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                disabled={!outcome.output}
                onClick={downloadOutput}
                className="btn-primary text-sm"
                style={{ minHeight: '44px', padding: '0 0.75rem' }}
              >
                <DownloadIcon size={15} />
                Download
              </button>
            </div>
          </div>

          {outcome.error ? (
            <div
              role="alert"
              className="flex-1 rounded-[4px] border p-4 text-sm"
              style={{
                borderColor: 'var(--danger)',
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
              }}
            >
              <p className="font-semibold">Syntax or format error</p>
              <p className="mt-1 font-mono text-xs">{outcome.error}</p>
            </div>
          ) : !outcome.output ? (
            <div
              className="flex min-h-[280px] flex-1 items-center justify-center rounded-[4px] border p-6 text-center text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-secondary)',
              }}
            >
              Paste input on the left or click Load sample to inspect formatted output.
            </div>
          ) : (
            <pre
              className="min-h-[280px] max-h-[420px] flex-1 overflow-auto rounded-[4px] border p-4 font-mono text-xs leading-relaxed"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-primary)',
              }}
            >
              {outcome.output}
            </pre>
          )}

          {copyError && (
            <p role="alert" className="mt-2 text-xs" style={{ color: 'var(--danger)' }}>
              {copyError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
