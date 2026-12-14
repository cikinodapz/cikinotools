import type { ComponentType, LazyExoticComponent } from 'react';

export type ToolCategory = 'Share & Links' | 'Media' | 'Data & Text' | 'Security';

export type ToolEngine = 'Rust/Wasm' | 'TypeScript';

export interface ToolTransferPayload {
  targetToolId: string;
  text: string;
  sourceLabel?: string;
}

export interface ToolComponentProps {
  initialTransfer?: ToolTransferPayload | null;
  onConsumeTransfer?: () => void;
  onSendToTool: (payload: ToolTransferPayload) => void;
}

export interface ToolDefinition {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  category: ToolCategory;
  engine: ToolEngine;
  keywords: string[];
  iconName: 'qr' | 'image' | 'link' | 'json' | 'hash';
  component: LazyExoticComponent<ComponentType<ToolComponentProps>>;
}
