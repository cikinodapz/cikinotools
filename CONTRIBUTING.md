# Contributing to CikinoTools

Thank you for your interest in contributing to CikinoTools. Every tool in this repository runs directly in the user's browser with zero backend servers, zero tracking, and offline support.

## Core principles for new tools

Before opening a pull request for a new tool, verify that it meets these criteria:

1. **Runs locally in the browser.** Do not send user input, files, or metadata to external APIs.
2. **Real value over filler.** Focus on focused daily utilities that work reliably with real edge cases.
3. **Clear states.** Handle empty, loading, and error states explicitly so users know what happened and what to do next.
4. **Accessible by default.** Every button, field, and dialog must work with keyboard navigation, visible labels, and WCAG AA contrast in both light and dark themes.

## Local development setup

### Prerequisites

- Node.js 20 or newer
- `corepack enable` (provides `pnpm` matching the version pinned in `package.json`)
- Rust toolchain with `wasm32-unknown-unknown` target and `wasm-pack` (only required when editing `crates/cikinotools-core` or building Wasm from scratch)

### Quick start

```bash
corepack enable
pnpm install
pnpm build:wasm
pnpm dev
```

If you are only adding a pure TypeScript tool and already built Wasm once, you can run `pnpm dev` directly without recompiling Rust.

## Adding a new tool

CikinoTools uses a modular registry pattern. Adding a tool requires two steps:

### 1. Create a folder under `src/tools/<your-tool-id>/`

Place the UI component in `index.tsx` and keep pure transformation logic in a separate `logic.ts` file with unit tests in `logic.test.ts`.

```text
src/tools/your-tool/
├── index.tsx
├── logic.ts
└── logic.test.ts
```

Your component receives `ToolComponentProps` (`initialTransfer`, `onConsumeTransfer`, `onSendToTool`), allowing it to send or receive text from other tools such as QR Code Studio.

### 2. Register the tool in `src/core/registry.ts`

Add a lazy-loaded entry to the `TOOLS` array with accurate `id`, `name`, `summary`, `category`, `engine` (`TypeScript` or `Rust/Wasm`), and search `keywords`.

### When should a tool use Rust/Wasm?

- Use **TypeScript** for lightweight string parsing, URL manipulation, JSON/CSV formatting, or browser-native APIs.
- Use **Rust/Wasm** (`crates/cikinotools-core`) for heavy binary operations such as image encoding, QR matrix rendering, cryptographic hashing of large files, or compression.
- Always run CPU-intensive Wasm calls inside a Web Worker (see `src/workers/image.worker.ts`) so the interface stays responsive.

## Verification checklist before opening a PR

Run all checks locally before pushing:

```bash
pnpm test:rust
pnpm build:wasm
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

If you modified Rust code, also run:

```bash
cargo clippy --workspace --all-targets -- -D warnings
```

## Reporting issues

Use the issue templates in `.github/ISSUE_TEMPLATE/` to report bugs or propose new tools. Include sample inputs or file formats whenever possible so maintainers can reproduce the issue quickly.
