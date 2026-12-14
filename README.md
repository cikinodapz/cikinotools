# CikinoTools

[![Live App](https://img.shields.io/badge/Live-cikinotools.ext--ompe.workers.dev-0F5C99?style=flat-square)](https://cikinotools.ext-ompe.workers.dev)
[![CI](https://img.shields.io/github/actions/workflow/status/cikinodapz/cikinotools/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/cikinodapz/cikinotools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-B83B0B?style=flat-square)](LICENSE)
[![Engine: Rust + Wasm](https://img.shields.io/badge/Engine-Rust%20%2B%20WebAssembly-1C1917?style=flat-square)](#architecture)
[![UI: React 19 + Vite](https://img.shields.io/badge/UI-React%2019%20%2B%20Vite-435366?style=flat-square)](#architecture)

**Local-first browser utility workbench powered by Rust WebAssembly and React 19.**  
Zero backend servers, zero file uploads, and full offline PWA support. Every computation stays inside your browser.

**[Open Live App →](https://cikinotools.ext-ompe.workers.dev)** · **[Report an Issue](https://github.com/cikinodapz/cikinotools/issues)** · **[Contributing Guide](CONTRIBUTING.md)**

---

## Highlights

- **100% client-side execution:** Links, Wi-Fi credentials, photos, JSON payloads, and checksums never leave browser memory.
- **Hybrid Rust/Wasm + TypeScript architecture:** The UI boots immediately in lightweight JS/CSS while binary workloads (QR generation, image re-encoding, cryptographic hashing) lazy-load a compiled Rust `.wasm` module and offload image processing to a dedicated Web Worker.
- **Workbench navigation & directory:** Launch directly from the interactive landing specimen, switch between horizontal **Carousel** and **List** views in the Tools Directory, or press `Ctrl+K` (`Cmd+K`) anywhere for keyboard-first command search.
- **Dual adaptive themes:** Ships with **Midnight Lucid** (dark default) and **Lucid Light**, verified for WCAG AA contrast across inputs, glass surfaces, and controls.
- **Offline-ready and portable:** Pre-caches static assets and `.wasm` binaries via Service Worker (`vite-plugin-pwa`), deploys cleanly to Cloudflare Workers Static Assets, and includes a multi-stage `Dockerfile` + Nginx configuration.

---

## Included Utilities

| Tool | Category | Engine | Capabilities |
| :--- | :--- | :--- | :--- |
| **QR Code Studio** | Share & Links | `Rust/Wasm` | Generate SVG and high-resolution PNG QR codes for URLs, plain text, Wi-Fi (`WIFI:T:WPA;...`), WhatsApp (`wa.me`), and vCard 3.0 contacts with custom colors, error correction levels, quiet zones, and optional center logo overlay. |
| **Image Optimizer & Converter** | Media | `Rust/Wasm` + Web Worker | Resize dimensions, convert between JPEG (adjustable quality), PNG, and lossless WebP, and strip EXIF/GPS camera metadata locally on a background worker thread. |
| **Link, WA & UTM Builder** | Share & Links | `TypeScript` | Normalize local phone numbers into prefilled `wa.me` links, compose UTM campaign URLs, or strip tracking query parameters (`utm_*`, `fbclid`, `gclid`, `igsh`) and send the result directly into QR Code Studio. |
| **JSON & CSV Formatter** | Data & Text | `TypeScript` | Validate JSON with line-level syntax diagnostics, format (2 or 4 spaces) or minify payloads, and convert tabular arrays two-way between JSON and CSV. |
| **Hash, Checksum & Password** | Security | `Rust/Wasm` | Compute SHA-256, SHA-512, and BLAKE3 digests for files or text with expected-hash comparison, generate UUID v4/v7 batches, and build CSPRNG passwords with Shannon entropy readout. |

---

## Architecture

```mermaid
flowchart LR
    UI["React 19 + TypeScript UI (Vite + Tailwind v4)"] -->|"Lazy import + singleton init()"| Glue["wasm-bindgen JS Glue"]
    UI -->|"Batch image jobs"| Worker["Web Worker (image.worker.ts)"]
    Worker --> Glue
    Glue --> Wasm["cikinotools-core.wasm (Rust Crate)"]
    UI <-->|"Pinned tools, history, theme"| Local["localStorage"]
```

- **`crates/cikinotools-core`**: Pure-Rust library crate (`qrcode`, `image`, `sha2`, `blake3`, `uuid`, `getrandom`, `base64`). Compiles natively for `cargo test` and targets `wasm32-unknown-unknown` via `wasm-pack --target web`.
- **`src/wasm/loader.ts`**: Lazily initializes the compiled Wasm module once per session so initial page load stays fast.
- **`src/workers/image.worker.ts`**: Keeps heavy pixel decoding and re-encoding off the main React rendering thread.
- **`src/core/registry.ts`**: Single source of truth driving the Tools Directory, mobile navigation drawer, footer utilities, and `Ctrl+K` Command Palette.

---

## Quick Start

### Prerequisites

- **Node.js** `>= 20.0.0`
- **pnpm** `>= 9.0.0` (via `corepack enable`)
- **Rust** toolchain with `wasm32-unknown-unknown` target and `wasm-pack`:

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

## Development Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start the Vite development server |
| `pnpm build:wasm` | Compile `crates/cikinotools-core` into `src/wasm/pkg` in release mode |
| `pnpm build:wasm:dev` | Compile the Rust Wasm crate in fast dev mode |
| `pnpm build` | Run `tsc -b` and build the production bundle + PWA Service Worker into `dist/` |
| `pnpm build:all` | Run `pnpm build:wasm` followed by `pnpm build` |
| `pnpm test` | Run frontend unit and component tests with Vitest |
| `pnpm test:rust` | Run native Rust unit tests across the Cargo workspace |
| `pnpm test:all` | Run both Rust and Vitest test suites |
| `pnpm typecheck` | Typecheck TypeScript without emitting files |
| `pnpm lint` | Lint TypeScript and React code with ESLint |

---

## Deployment

### Cloudflare Workers (Static Assets)

```bash
pnpm build
npx --yes wrangler deploy --name cikinotools --assets=./dist --compatibility-date 2026-12-08
```

### Docker + Nginx

CikinoTools ships with a multi-stage `Dockerfile` and an `nginx.conf` configured with `application/wasm` MIME types and gzip compression:

```bash
docker build -t cikinotools .
docker run -d -p 8080:80 --name cikinotools cikinotools
```

Then visit `http://localhost:8080`.

---

## Project Layout

```text
cikinotools/
├── crates/
│   └── cikinotools-core/       # Pure-Rust Wasm engine (qr, image_ops, crypto_hash)
├── public/                     # Favicon and SVG PWA icons
├── src/
│   ├── components/             # AppShell, WorkbenchHome, ToolsPage, CommandPalette, Icons
│   ├── core/                   # Tool registry and shared TypeScript contracts
│   ├── hooks/                  # Theme switcher, clipboard helper, localStorage state
│   ├── tools/                  # Self-contained tool modules (1 directory per tool)
│   ├── wasm/                   # Lazy Wasm loader and generated wasm-pack bindings
│   └── workers/                # Background Web Worker for image compression/conversion
├── .github/workflows/ci.yml    # Rust clippy + Cargo test + Wasm + Typecheck + Lint + Vitest CI
├── CONTRIBUTING.md             # Guidelines for adding new tools and opening PRs
├── DESIGN.md                   # Palette, contrast ratios, and typography specifications
├── Dockerfile                  # Multi-stage Rust + pnpm + Nginx static build
└── LICENSE                     # MIT
```

---

## Contributing

Contributions are welcome, whether adding a new TypeScript utility or expanding the Rust/Wasm core. See [CONTRIBUTING.md](CONTRIBUTING.md) for the folder structure, coding standards, and pre-PR checks.

## License

Released under the [MIT License](LICENSE).
