# CikinoTools

[![License: MIT](https://img.shields.io/badge/License-MIT-B83B0B.svg)](LICENSE)
[![Engine: Rust + Wasm](https://img.shields.io/badge/Engine-Rust%20%2B%20WebAssembly-1C1917.svg)](#architecture)
[![UI: React + Vite](https://img.shields.io/badge/UI-React%2019%20%2B%20Vite-57534E.svg)](#architecture)
[![Package Manager: pnpm](https://img.shields.io/badge/pnpm-11.x-F69220.svg)](#quick-start)

**Local-first productivity tools that run directly in your browser.**  
Zero backend servers, zero file uploads, zero ads, and offline PWA support, built with a hybrid **React + TypeScript** interface and a **Rust WebAssembly** compute engine.

---

## Why CikinoTools?

Most online QR generators, image compressors, and JSON formatters are cluttered with ads, force logins, or upload your files to third-party servers. CikinoTools keeps every byte on your machine:

- **100% client-side execution:** Files, links, Wi-Fi passwords, and JSON payloads stay in browser memory.
- **Hybrid Rust/Wasm + TypeScript architecture:** The UI loads immediately in plain JS/CSS while heavy binary workloads (QR matrix rendering, image re-encoding, cryptographic hashing) lazy-load a compiled Rust `.wasm` module and offload image work to a Web Worker.
- **Keyboard-first workbench:** Press `Ctrl+K` (or `Cmd+K`) anywhere to jump between tools, pin favorites locally, or pipe generated links directly into QR Code Studio.
- **Offline-ready and self-hostable:** Pre-caches static and `.wasm` assets via Service Worker, and ships with a multi-stage `Dockerfile` for private or internal team deployments.
- **Modular contributor design:** Each tool lives in a self-contained folder under `src/tools/` and registers cleanly in `src/core/registry.ts`. Contributors can add TypeScript tools without touching Rust.

---

## Included Tools (v1)

| # | Tool | Engine | Key capabilities |
| :-: | :--- | :--- | :--- |
| 01 | **QR Code Studio** | `Rust/Wasm` | Encode URLs, Wi-Fi (`WIFI:T:WPA;...`), WhatsApp (`wa.me`), and vCard 3.0 contacts. Customize colors, error correction, quiet zone, optional center logo overlay, and export SVG or high-res PNG. |
| 02 | **Image Optimizer & Converter** | `Rust/Wasm` + Web Worker | Resize dimensions, convert between JPEG (adjustable quality), PNG (adaptive lossless), and lossless WebP, and strip EXIF/GPS camera metadata on re-encode. |
| 03 | **Link, WA & UTM Builder** | `TypeScript` | Build prefilled `wa.me` links with automatic local number normalization, construct UTM campaign URLs, or strip tracking parameters (`utm_*`, `fbclid`, `gclid`, `igsh`) and pipe output straight into QR Code Studio. |
| 04 | **JSON & CSV Formatter** | `TypeScript` | Validate, format (2 or 4 spaces), and minify JSON with clear syntax diagnostics, plus two-way conversion between tabular JSON arrays and CSV. |
| 05 | **Hash, Checksum & Password** | `Rust/Wasm` | Compute SHA-256, SHA-512, and BLAKE3 checksums for local files or text with expected-hash verification, generate UUID v4/v7 batches, and create CSPRNG passwords with Shannon entropy readout. |

---

## Architecture

```mermaid
flowchart LR
    UI["React 19 + TypeScript UI (Vite + Tailwind)"] -->|"Lazy import + singleton init()"| Glue["wasm-bindgen JS Glue"]
    UI -->|"Image batch encoding"| Worker["Web Worker (image.worker.ts)"]
    Worker --> Glue
    Glue --> Wasm["cikinotools-core.wasm (Pure-Rust Crate)"]
    UI <-->|"Pinned tools, recent history, theme"| Local["localStorage"]
```

- **`crates/cikinotools-core`**: Pure-Rust library crate (`qrcode`, `image`, `sha2`, `blake3`, `uuid`, `getrandom`). Compiles both natively for `cargo test` and to `wasm32-unknown-unknown` via `wasm-pack --target web`.
- **`src/wasm/loader.ts`**: Lazily initializes the compiled Wasm module once per session so the initial page render stays lightweight.
- **`src/workers/image.worker.ts`**: Isolates CPU-heavy image decoding and re-encoding off the main UI thread.
- **`src/core/registry.ts`**: Single source of truth for sidebar navigation, directory filtering, and the `Ctrl+K` command palette.

---

## Quick Start

### Prerequisites

- **Node.js** 20+
- **pnpm** via Corepack (`corepack enable`)
- **Rust** toolchain with the WebAssembly target and `wasm-pack`:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack
```

### Run Locally

```bash
git clone https://github.com/cikinodapz/cikinotools.git
cd cikinotools

corepack enable
pnpm install
pnpm build:wasm
pnpm dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

---

## Self-Hosting with Docker

CikinoTools compiles into static files served by Nginx with proper `application/wasm` MIME headers and gzip compression.

```bash
docker build -t cikinotools .
docker run -d -p 8080:80 --name cikinotools cikinotools
```

Then open `http://localhost:8080` in your browser.

---

## Development Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start the Vite development server |
| `pnpm build:wasm` | Compile `crates/cikinotools-core` to `src/wasm/pkg` in release mode |
| `pnpm build` | Typecheck with TypeScript and build the production bundle (including PWA assets) |
| `pnpm build:all` | Run `pnpm build:wasm` followed by `pnpm build` |
| `pnpm test` | Run frontend unit tests with Vitest |
| `pnpm test:rust` | Run native Rust unit tests across the Cargo workspace |
| `pnpm test:all` | Run both Rust and Vitest test suites |
| `pnpm typecheck` | Run `tsc --noEmit` |
| `pnpm lint` | Lint TypeScript and React files with ESLint |

---

## Project Layout

```text
cikinotools/
├── crates/
│   └── cikinotools-core/       # Pure-Rust Wasm engine (qr, image_ops, crypto_hash)
├── public/                     # Favicon and PWA icons
├── src/
│   ├── components/             # AppShell, WorkbenchHome, CommandPalette, custom SVG icons
│   ├── core/                   # Tool registry and shared TypeScript contracts
│   ├── hooks/                  # Theme toggle, clipboard helper, localStorage favorites
│   ├── tools/                  # Self-contained tool folders (1 tool = 1 directory)
│   ├── wasm/                   # Lazy Wasm loader and wasm-pack output (pkg/)
│   └── workers/                # Web Worker for background image processing
├── .github/workflows/ci.yml    # Automated Rust + Wasm + Frontend CI pipeline
├── CONTRIBUTING.md             # Guide for adding new tools and opening PRs
├── DESIGN.md                   # Visual tokens, contrast ratios, and typography direction
├── Dockerfile                  # Multi-stage Rust + pnpm + Nginx static image
└── LICENSE                     # MIT
```

---

## Contributing

Contributions are welcome, including new pure-TypeScript tools or Rust/Wasm modules. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the folder convention, coding standards, and pre-PR verification checklist.

## License

Released under the [MIT License](LICENSE).
