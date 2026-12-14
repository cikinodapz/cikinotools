import { lazy } from 'react';
import type { ToolCategory, ToolDefinition } from './types';

export const TOOL_CATEGORIES: ToolCategory[] = [
  'Share & Links',
  'Media',
  'Data & Text',
  'Security',
];

export const TOOLS: ToolDefinition[] = [
  {
    id: 'qr-studio',
    name: 'QR Code Studio',
    shortName: 'QR Studio',
    summary:
      'Generate crisp SVG and high-resolution PNG QR codes for URLs, Wi-Fi networks, WhatsApp chats, and vCards with optional center logos.',
    category: 'Share & Links',
    engine: 'Rust/Wasm',
    keywords: ['qr', 'qrcode', 'barcode', 'wifi', 'whatsapp', 'vcard', 'svg', 'png', 'logo'],
    iconName: 'qr',
    component: lazy(() => import('@/tools/qr-studio')),
  },
  {
    id: 'image-optimizer',
    name: 'Image Optimizer & Converter',
    shortName: 'Image Optimizer',
    summary:
      'Resize, compress, convert between JPEG, PNG, and lossless WebP, and strip EXIF camera metadata locally inside a Web Worker.',
    category: 'Media',
    engine: 'Rust/Wasm',
    keywords: ['image', 'compress', 'resize', 'webp', 'jpeg', 'png', 'exif', 'strip', 'photo'],
    iconName: 'image',
    component: lazy(() => import('@/tools/image-optimizer')),
  },
  {
    id: 'link-utm-builder',
    name: 'Link, WA & UTM Builder',
    shortName: 'Link & WA Builder',
    summary:
      'Create prefilled wa.me links, build UTM campaign URLs, or strip tracking parameters like fbclid and utm_* before sharing.',
    category: 'Share & Links',
    engine: 'TypeScript',
    keywords: ['whatsapp', 'wa', 'utm', 'url', 'link', 'clean', 'strip', 'fbclid', 'tracking'],
    iconName: 'link',
    component: lazy(() => import('@/tools/link-utm-builder')),
  },
  {
    id: 'json-formatter',
    name: 'JSON & CSV Formatter',
    shortName: 'JSON & CSV',
    summary:
      'Validate, format, and minify JSON payloads with clear syntax errors, or convert tabular arrays between JSON and CSV.',
    category: 'Data & Text',
    engine: 'TypeScript',
    keywords: ['json', 'csv', 'format', 'beautify', 'minify', 'validate', 'parse', 'table'],
    iconName: 'json',
    component: lazy(() => import('@/tools/json-formatter')),
  },
  {
    id: 'hash-password',
    name: 'Hash, Checksum & Password',
    shortName: 'Hash & Password',
    summary:
      'Compute SHA-256, SHA-512, and BLAKE3 checksums for files or text, generate UUID v4/v7 IDs, and create CSPRNG passwords with entropy readout.',
    category: 'Security',
    engine: 'Rust/Wasm',
    keywords: ['hash', 'sha256', 'sha512', 'blake3', 'checksum', 'uuid', 'password', 'entropy'],
    iconName: 'hash',
    component: lazy(() => import('@/tools/hash-password')),
  },
];

export function findToolById(id: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.id === id);
}
