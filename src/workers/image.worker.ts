import { loadWasm, type ProcessedImageMeta } from '@/wasm/loader';

export interface ImageWorkerRequest {
  id: string;
  bytes: ArrayBuffer;
  format: 'jpeg' | 'png' | 'webp';
  quality: number;
  maxWidth?: number;
  maxHeight?: number;
}

export interface ImageWorkerResponse {
  id: string;
  ok: true;
  meta: ProcessedImageMeta;
  base64: string;
}

export interface ImageWorkerError {
  id: string;
  ok: false;
  error: string;
}

self.onmessage = async (event: MessageEvent<ImageWorkerRequest>) => {
  const { id, bytes, format, quality, maxWidth, maxHeight } = event.data;
  try {
    const wasm = await loadWasm();
    const result = wasm.process_image_wasm(
      new Uint8Array(bytes),
      format,
      quality,
      maxWidth,
      maxHeight,
    );
    const response: ImageWorkerResponse = {
      id,
      ok: true,
      meta: result.meta,
      base64: result.base64,
    };
    self.postMessage(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const response: ImageWorkerError = {
      id,
      ok: false,
      error: message,
    };
    self.postMessage(response);
  }
};
