import { describe, expect, it } from 'vitest';
import { findToolById, TOOL_CATEGORIES, TOOLS } from './registry';

describe('tool registry', () => {
  it('registers all five v1 tools with unique IDs and valid categories', () => {
    expect(TOOLS).toHaveLength(5);
    const ids = new Set(TOOLS.map((t) => t.id));
    expect(ids.size).toBe(TOOLS.length);

    for (const tool of TOOLS) {
      expect(TOOL_CATEGORIES).toContain(tool.category);
      expect(tool.keywords.length).toBeGreaterThan(0);
      expect(findToolById(tool.id)).toBe(tool);
    }
  });
});
