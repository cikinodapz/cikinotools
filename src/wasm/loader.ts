export interface ProcessedImageMeta {
  original_width: number;
  original_height: number;
  width: number;
  height: number;
  original_size: number;
  output_size: number;
  format: string;
  mime_type: string;
}

export interface WasmImageOutput {
  meta: ProcessedImageMeta;
  base64: string;
}

export interface HashDigestResult {
  sha256: string;
  sha512: string;
  blake3: string;
  byte_length: number;
}

export interface PasswordResult {
  password: string;
  entropy_bits: number;
  pool_size: number;
}

export interface CikinoWasmModule {
  generate_qr_svg: (
    content: string,
    ecLevel: string,
    fgHex: string,
    bgHex: string,
    quietZone: boolean,
    minDim: number,
  ) => string;
  generate_qr_png: (
    content: string,
    ecLevel: string,
    fgHex: string,
    bgHex: string,
    quietZone: boolean,
    scale: number,
    logoBytes?: Uint8Array,
  ) => Uint8Array;
  process_image_wasm: (
    input: Uint8Array,
    format: string,
    quality: number,
    maxWidth?: number,
    maxHeight?: number,
  ) => WasmImageOutput;
  hash_bytes_wasm: (data: Uint8Array) => HashDigestResult;
  generate_uuids_wasm: (version: string, count: number) => string[];
  generate_password_wasm: (
    length: number,
    useUpper: boolean,
    useLower: boolean,
    useDigits: boolean,
    useSymbols: boolean,
    excludeAmbiguous: boolean,
  ) => PasswordResult;
}

let cachedPromise: Promise<CikinoWasmModule> | null = null;

// Lazily loads and initializes the compiled Rust Wasm module once per runtime.
export function loadWasm(): Promise<CikinoWasmModule> {
  if (!cachedPromise) {
    cachedPromise = (async () => {
      const mod = await import('./pkg/cikinotools_core');
      await mod.default();
      return mod as unknown as CikinoWasmModule;
    })().catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }
  return cachedPromise;
}
