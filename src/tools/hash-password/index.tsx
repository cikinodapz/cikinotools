import { useEffect, useState } from 'react';
import { CopyIcon } from '@/components/ui/Icons';
import { useClipboard } from '@/hooks/useClipboard';
import {
  loadWasm,
  type HashDigestResult,
  type PasswordResult,
} from '@/wasm/loader';

type SecurityTab = 'hash' | 'uuid' | 'password';

export default function HashPasswordTool() {
  const [tab, setTab] = useState<SecurityTab>('hash');

  const [hashText, setHashText] = useState('');
  const [hashFileName, setHashFileName] = useState<string | null>(null);
  const [hashResult, setHashResult] = useState<HashDigestResult | null>(null);
  const [hashLoading, setHashLoading] = useState(false);
  const [hashError, setHashError] = useState<string | null>(null);
  const [expectedChecksum, setExpectedChecksum] = useState('');

  const [uuidVersion, setUuidVersion] = useState<'v4' | 'v7'>('v7');
  const [uuidCount, setUuidCount] = useState<number>(5);
  const [uuids, setUuids] = useState<string[]>([]);
  const [uuidError, setUuidError] = useState<string | null>(null);

  const [pwLength, setPwLength] = useState<number>(20);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [pwResult, setPwResult] = useState<PasswordResult | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const { copiedKey, copyError, copy } = useClipboard();

  useEffect(() => {
    if (tab !== 'hash' || hashFileName) return;
    if (!hashText) {
      setHashResult(null);
      setHashError(null);
      return;
    }

    let cancelled = false;
    setHashLoading(true);
    loadWasm()
      .then((wasm) => {
        if (cancelled) return;
        const encoded = new TextEncoder().encode(hashText);
        setHashResult(wasm.hash_bytes_wasm(encoded));
        setHashError(null);
        setHashLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setHashError(err instanceof Error ? err.message : String(err));
        setHashLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tab, hashText, hashFileName]);

  const handleFileChecksum = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHashLoading(true);
    setHashError(null);
    setHashFileName(file.name);
    try {
      const [wasm, buffer] = await Promise.all([loadWasm(), file.arrayBuffer()]);
      setHashResult(wasm.hash_bytes_wasm(new Uint8Array(buffer)));
    } catch (err) {
      setHashError(err instanceof Error ? err.message : String(err));
      setHashResult(null);
    } finally {
      setHashLoading(false);
    }
  };

  const clearFileMode = () => {
    setHashFileName(null);
    setHashResult(null);
    setHashError(null);
  };

  const generateUuids = async () => {
    try {
      const wasm = await loadWasm();
      const generated = wasm.generate_uuids_wasm(uuidVersion, uuidCount);
      setUuids(generated);
      setUuidError(null);
    } catch (err) {
      setUuidError(err instanceof Error ? err.message : String(err));
    }
  };

  const generatePassword = async () => {
    try {
      const wasm = await loadWasm();
      const res = wasm.generate_password_wasm(
        pwLength,
        useUpper,
        useLower,
        useDigits,
        useSymbols,
        excludeAmbiguous,
      );
      setPwResult(res);
      setPwError(null);
    } catch (err) {
      setPwError(err instanceof Error ? err.message : String(err));
      setPwResult(null);
    }
  };

  useEffect(() => {
    if (tab === 'uuid' && uuids.length === 0) {
      void generateUuids();
    }
    if (tab === 'password' && !pwResult && !pwError) {
      void generatePassword();
    }
    // Initialize defaults when opening UUID or Password tabs for the first time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const trimmedExpected = expectedChecksum.trim().toLowerCase();
  const matchedAlgorithm =
    hashResult && trimmedExpected
      ? hashResult.sha256 === trimmedExpected
        ? 'SHA-256'
        : hashResult.sha512 === trimmedExpected
          ? 'SHA-512'
          : hashResult.blake3 === trimmedExpected
            ? 'BLAKE3'
            : null
      : null;

  return (
    <div className="space-y-6">
      <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
          05 · Security · Rust/Wasm
        </p>
        <h1 className="heading-fluid mt-1.5 font-bold" style={{ color: 'var(--text-primary)' }}>
          Hash, Checksum & Password
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--text-secondary)' }}>
          Compute SHA-256, SHA-512, and BLAKE3 digests locally in Rust WebAssembly, generate UUID
          v4/v7 identifiers, or create CSPRNG passwords with Shannon entropy calculation.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Security utility mode">
        {(
          [
            { id: 'hash', label: 'File & text checksum' },
            { id: 'uuid', label: 'UUID v4 / v7' },
            { id: 'password', label: 'Password generator' },
          ] as const
        ).map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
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

      {tab === 'hash' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="workbench-panel space-y-4 p-5 sm:p-6">
            <div>
              <label htmlFor="hash-file-input" className="field-label">
                Hash a local file (never uploaded)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="hash-file-input"
                  type="file"
                  onChange={handleFileChecksum}
                  className="field-input text-sm"
                />
                {hashFileName && (
                  <button type="button" onClick={clearFileMode} className="btn-secondary text-sm">
                    Switch back to text
                  </button>
                )}
              </div>
              {hashFileName && (
                <p className="mt-1.5 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Hashing file: {hashFileName}
                </p>
              )}
            </div>

            {!hashFileName && (
              <div>
                <label htmlFor="hash-text-input" className="field-label">
                  Or enter text to hash
                </label>
                <textarea
                  id="hash-text-input"
                  rows={5}
                  value={hashText}
                  onChange={(e) => setHashText(e.target.value)}
                  placeholder="Type or paste text to compute SHA-256, SHA-512, and BLAKE3..."
                  className="field-input font-mono text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="expected-checksum" className="field-label">
                Verify against expected checksum (optional)
              </label>
              <input
                id="expected-checksum"
                type="text"
                value={expectedChecksum}
                onChange={(e) => setExpectedChecksum(e.target.value)}
                placeholder="Paste a SHA-256, SHA-512, or BLAKE3 hex string..."
                className="field-input font-mono text-xs"
              />
              {trimmedExpected && hashResult && (
                <p
                  role="status"
                  className="mt-2 rounded-[4px] border px-3 py-2 text-xs font-semibold"
                  style={{
                    borderColor: matchedAlgorithm ? 'var(--success)' : 'var(--danger)',
                    backgroundColor: matchedAlgorithm ? 'var(--success-bg)' : 'var(--danger-bg)',
                    color: matchedAlgorithm ? 'var(--success)' : 'var(--danger)',
                  }}
                >
                  {matchedAlgorithm
                    ? `Match verified: identical to ${matchedAlgorithm} digest.`
                    : 'Mismatch: none of the computed digests match the expected value.'}
                </p>
              )}
            </div>
          </div>

          <div className="workbench-panel space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Digests
              </h2>
              {hashResult && (
                <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {hashResult.byte_length.toLocaleString()} bytes
                </span>
              )}
            </div>

            {hashError ? (
              <p role="alert" className="text-sm" style={{ color: 'var(--danger)' }}>
                {hashError}
              </p>
            ) : hashLoading ? (
              <p role="status" className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Computing digests in Rust WebAssembly...
              </p>
            ) : !hashResult ? (
              <div
                className="rounded-[4px] border p-6 text-center text-sm"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-muted)',
                  color: 'var(--text-secondary)',
                }}
              >
                Choose a file or enter text on the left to calculate SHA-256, SHA-512, and BLAKE3
                digests.
              </div>
            ) : (
              <div className="space-y-3">
                {(
                  [
                    ['SHA-256', hashResult.sha256],
                    ['BLAKE3', hashResult.blake3],
                    ['SHA-512', hashResult.sha512],
                  ] as const
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-[4px] border p-3"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-muted)',
                    }}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold">{label}</span>
                      <button
                        type="button"
                        onClick={() => copy(value, label)}
                        className="btn-secondary text-xs"
                        style={{ minHeight: '44px', padding: '0 0.75rem' }}
                      >
                        <CopyIcon size={14} />
                        {copiedKey === label ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="break-all font-mono text-xs" style={{ color: 'var(--text-primary)' }}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'uuid' && (
        <div className="workbench-panel space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="uuid-version" className="field-label">
                Version
              </label>
              <select
                id="uuid-version"
                value={uuidVersion}
                onChange={(e) => setUuidVersion(e.target.value as 'v4' | 'v7')}
                className="field-input w-56"
              >
                <option value="v7">UUID v7 (time-ordered)</option>
                <option value="v4">UUID v4 (random)</option>
              </select>
            </div>

            <div>
              <label htmlFor="uuid-count" className="field-label">
                Quantity (1 to 50)
              </label>
              <input
                id="uuid-count"
                type="number"
                min={1}
                max={50}
                value={uuidCount}
                onChange={(e) => setUuidCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                className="field-input w-28 font-mono"
              />
            </div>

            <button type="button" onClick={() => void generateUuids()} className="btn-primary">
              Generate UUIDs
            </button>
            <button
              type="button"
              disabled={uuids.length === 0}
              onClick={() => copy(uuids.join('\n'), 'uuid-all')}
              className="btn-secondary"
            >
              <CopyIcon size={15} />
              {copiedKey === 'uuid-all' ? 'Copied all' : 'Copy all'}
            </button>
          </div>

          {uuidError && (
            <p role="alert" className="text-sm" style={{ color: 'var(--danger)' }}>
              {uuidError}
            </p>
          )}

          {uuids.length > 0 && (
            <ul className="divide-y rounded-[4px] border" style={{ borderColor: 'var(--border-subtle)' }}>
              {uuids.map((id) => (
                <li
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <code className="break-all text-sm">{id}</code>
                  <button
                    type="button"
                    onClick={() => copy(id, id)}
                    className="btn-secondary text-xs"
                    style={{ minHeight: '44px', padding: '0 0.75rem' }}
                  >
                    <CopyIcon size={14} />
                    {copiedKey === id ? 'Copied' : 'Copy'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'password' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div className="workbench-panel space-y-4 p-5 sm:p-6">
            <div>
              <label htmlFor="pw-length" className="field-label">
                Length ({pwLength} characters)
              </label>
              <input
                id="pw-length"
                type="range"
                min={8}
                max={64}
                value={pwLength}
                onChange={(e) => setPwLength(Number(e.target.value))}
                className="h-6 w-full accent-[var(--accent)]"
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <label htmlFor="pw-upper" className="flex min-h-[44px] items-center gap-2 text-sm">
                <input
                  id="pw-upper"
                  type="checkbox"
                  checked={useUpper}
                  onChange={(e) => setUseUpper(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Uppercase (A-Z)</span>
              </label>
              <label htmlFor="pw-lower" className="flex min-h-[44px] items-center gap-2 text-sm">
                <input
                  id="pw-lower"
                  type="checkbox"
                  checked={useLower}
                  onChange={(e) => setUseLower(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Lowercase (a-z)</span>
              </label>
              <label htmlFor="pw-digits" className="flex min-h-[44px] items-center gap-2 text-sm">
                <input
                  id="pw-digits"
                  type="checkbox"
                  checked={useDigits}
                  onChange={(e) => setUseDigits(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Digits (0-9)</span>
              </label>
              <label htmlFor="pw-symbols" className="flex min-h-[44px] items-center gap-2 text-sm">
                <input
                  id="pw-symbols"
                  type="checkbox"
                  checked={useSymbols}
                  onChange={(e) => setUseSymbols(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Symbols (!@#$...)</span>
              </label>
              <label
                htmlFor="pw-ambiguous"
                className="flex min-h-[44px] items-center gap-2 text-sm sm:col-span-2"
              >
                <input
                  id="pw-ambiguous"
                  type="checkbox"
                  checked={excludeAmbiguous}
                  onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Exclude ambiguous characters (0, O, 1, l, I)</span>
              </label>
            </div>

            <button
              type="button"
              onClick={() => void generatePassword()}
              className="btn-primary w-full sm:w-auto"
            >
              Generate password
            </button>
          </div>

          <div className="workbench-panel space-y-4 p-5 sm:p-6">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Generated password
            </h2>

            {pwError ? (
              <div
                role="alert"
                className="rounded-[4px] border p-4 text-sm"
                style={{
                  borderColor: 'var(--danger)',
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger)',
                }}
              >
                {pwError}
              </div>
            ) : pwResult ? (
              <>
                <div
                  className="break-all rounded-[4px] border p-4 font-mono text-base font-semibold"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-muted)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {pwResult.password}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Entropy:{' '}
                    <strong className="font-mono" style={{ color: 'var(--text-primary)' }}>
                      {pwResult.entropy_bits} bits
                    </strong>{' '}
                    (pool: {pwResult.pool_size} chars)
                  </span>
                  <button
                    type="button"
                    onClick={() => copy(pwResult.password, 'pw')}
                    className="btn-primary"
                  >
                    <CopyIcon size={15} />
                    {copiedKey === 'pw' ? 'Copied password' : 'Copy password'}
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Click Generate password to create a CSPRNG password.
              </p>
            )}
          </div>
        </div>
      )}

      {copyError && (
        <p role="alert" className="text-xs" style={{ color: 'var(--danger)' }}>
          {copyError}
        </p>
      )}
    </div>
  );
}
