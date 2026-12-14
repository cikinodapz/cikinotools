import { useEffect, useRef, useState } from 'react';
import { DownloadIcon } from '@/components/ui/Icons';
import type { ProcessedImageMeta } from '@/wasm/loader';
import type { ImageWorkerError, ImageWorkerResponse } from '@/workers/image.worker';

type TargetFormat = 'jpeg' | 'png' | 'webp';

interface QueueItem {
  id: string;
  file: File;
  status: 'idle' | 'processing' | 'done' | 'error';
  error?: string;
  meta?: ProcessedImageMeta;
  outputUrl?: string;
  outputExt?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageOptimizerTool() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [format, setFormat] = useState<TargetFormat>('jpeg');
  const [quality, setQuality] = useState<number>(82);
  const [maxWidth, setMaxWidth] = useState<string>('');
  const [maxHeight, setMaxHeight] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const worker = new Worker(new URL('../../workers/image.worker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<ImageWorkerResponse | ImageWorkerError>) => {
      const msg = event.data;
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== msg.id) return item;
          if (item.outputUrl) {
            URL.revokeObjectURL(item.outputUrl);
          }
          if (!msg.ok) {
            return { ...item, status: 'error', error: msg.error, outputUrl: undefined };
          }
          const binary = atob(msg.base64);
          const arr = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            arr[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([arr], { type: msg.meta.mime_type });
          const outputUrl = URL.createObjectURL(blob);
          const ext = msg.meta.format === 'jpeg' ? 'jpg' : msg.meta.format;
          return {
            ...item,
            status: 'done',
            error: undefined,
            meta: msg.meta,
            outputUrl,
            outputExt: ext,
          };
        }),
      );
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
      });
    };
    // Cleanup remaining object URLs on unmount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;

    const newItems: QueueItem[] = valid.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      status: 'idle',
    }));
    setItems((prev) => [...prev, ...newItems]);
  };

  const processItem = async (item: QueueItem) => {
    const worker = workerRef.current;
    if (!worker) return;

    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, status: 'processing', error: undefined } : x)),
    );

    try {
      const buffer = await item.file.arrayBuffer();
      const parsedW = maxWidth.trim() ? Number(maxWidth) : undefined;
      const parsedH = maxHeight.trim() ? Number(maxHeight) : undefined;
      worker.postMessage(
        {
          id: item.id,
          bytes: buffer,
          format,
          quality,
          maxWidth: parsedW && parsedW > 0 ? Math.floor(parsedW) : undefined,
          maxHeight: parsedH && parsedH > 0 ? Math.floor(parsedH) : undefined,
        },
        [buffer],
      );
    } catch {
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id ? { ...x, status: 'error', error: 'Could not read image bytes.' } : x,
        ),
      );
    }
  };

  const processAll = () => {
    items.forEach((item) => {
      if (item.status !== 'processing') {
        void processItem(item);
      }
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target?.outputUrl) URL.revokeObjectURL(target.outputUrl);
      return prev.filter((x) => x.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((item) => {
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    });
    setItems([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isProcessingAny = items.some((i) => i.status === 'processing');

  return (
    <div className="space-y-6">
      <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
          02 · Media · Rust/Wasm + Web Worker
        </p>
        <h1 className="heading-fluid mt-1.5 font-bold" style={{ color: 'var(--text-primary)' }}>
          Image Optimizer & Converter
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--text-secondary)' }}>
          Resize dimensions, convert between JPEG, PNG, and lossless WebP, and strip EXIF/GPS
          metadata by re-encoding pixel buffers inside a background Web Worker.
        </p>
      </div>

      <div className="workbench-panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <div className="min-w-0">
          <label htmlFor="img-format" className="field-label">
            Target format
          </label>
          <select
            id="img-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as TargetFormat)}
            className="field-input"
          >
            <option value="jpeg">JPEG (adjustable quality)</option>
            <option value="png">PNG (adaptive lossless)</option>
            <option value="webp">WebP (pure-Rust lossless)</option>
          </select>
        </div>

        <div>
          <label htmlFor="img-quality" className="field-label">
            JPEG quality ({quality}%)
          </label>
          <input
            id="img-quality"
            type="range"
            min={20}
            max={100}
            value={quality}
            disabled={format !== 'jpeg'}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-2 h-6 w-full accent-[var(--accent)]"
          />
          {format !== 'jpeg' && (
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Applies to JPEG output only.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="img-max-w" className="field-label">
            Max width (px, optional)
          </label>
          <input
            id="img-max-w"
            type="number"
            min={16}
            max={8000}
            value={maxWidth}
            onChange={(e) => setMaxWidth(e.target.value)}
            placeholder="Keep original"
            className="field-input font-mono"
          />
        </div>

        <div>
          <label htmlFor="img-max-h" className="field-label">
            Max height (px, optional)
          </label>
          <input
            id="img-max-h"
            type="number"
            min={16}
            max={8000}
            value={maxHeight}
            onChange={(e) => setMaxHeight(e.target.value)}
            placeholder="Keep original"
            className="field-input font-mono"
          />
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          addFiles(e.dataTransfer.files);
        }}
        className="workbench-panel flex flex-col items-center justify-center gap-3 border-dashed p-5 text-center sm:p-8"
        style={{
          borderWidth: '2px',
          borderColor: dragActive ? 'var(--accent)' : 'var(--border-control)',
          backgroundColor: dragActive ? 'var(--accent-tint)' : 'var(--glass-bg)',
        }}
      >
        <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
          Drop PNG, JPEG, or WebP images here
        </p>
        <p className="max-w-md text-sm" style={{ color: 'var(--text-secondary)' }}>
          Files never leave your device. EXIF camera model and GPS coordinates are removed during
          re-encoding.
        </p>
        <input
          ref={fileInputRef}
          id="img-file-picker"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => addFiles(e.target.files)}
          className="sr-only"
        />
        <label htmlFor="img-file-picker" className="btn-secondary mt-1">
          Select images from device
        </label>
      </div>

      {items.length === 0 ? (
        <div className="workbench-panel p-6 text-center">
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Queue is empty
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Select one or more images above, adjust target format or dimensions, then click Convert
            all.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              {items.length} {items.length === 1 ? 'image' : 'images'} in queue
            </p>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button
                type="button"
                disabled={isProcessingAny}
                onClick={processAll}
                className="btn-primary flex-1 sm:flex-initial"
              >
                {isProcessingAny ? 'Processing in worker...' : 'Convert all'}
              </button>
              <button type="button" onClick={clearAll} className="btn-secondary flex-1 sm:flex-initial">
                Clear queue
              </button>
            </div>
          </div>

          <div
            className="workbench-panel divide-y overflow-hidden"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {items.map((item) => {
              const savedPct =
                item.meta && item.meta.original_size > 0
                  ? Math.round(
                      ((item.meta.original_size - item.meta.output_size) /
                        item.meta.original_size) *
                        100,
                    )
                  : null;
              const baseName = item.file.name.replace(/\.[^.]+$/, '');
              return (
                <div
                  key={item.id}
                  className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.file.name}
                    </p>
                    <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Original: {formatBytes(item.file.size)}
                      {item.meta && (
                        <>
                          {' '}
                          ({item.meta.original_width}x{item.meta.original_height}) {'->'} Output:{' '}
                          {formatBytes(item.meta.output_size)} ({item.meta.width}x{item.meta.height})
                          {savedPct !== null &&
                            ` · ${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}`}
                        </>
                      )}
                    </p>
                    {item.status === 'processing' && (
                      <p role="status" className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                        Encoding inside Rust WebAssembly worker...
                      </p>
                    )}
                    {item.status === 'done' && (
                      <p className="text-xs font-medium" style={{ color: 'var(--success)' }}>
                        Ready ({item.meta?.format.toUpperCase()}, EXIF stripped)
                      </p>
                    )}
                    {item.status === 'error' && (
                      <p role="alert" className="text-xs font-medium" style={{ color: 'var(--danger)' }}>
                        Failed: {item.error}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={item.status === 'processing'}
                      onClick={() => void processItem(item)}
                      className="btn-secondary text-sm"
                    >
                      {item.status === 'done' ? 'Re-run' : 'Convert'}
                    </button>
                    {item.outputUrl && (
                      <a
                        href={item.outputUrl}
                        download={`${baseName}-optimized.${item.outputExt ?? format}`}
                        className="btn-primary text-sm"
                      >
                        <DownloadIcon size={15} />
                        Save
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="btn-secondary text-sm"
                      aria-label={`Remove ${item.file.name} from queue`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
