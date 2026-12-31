import { describe, expect, it } from 'vitest';
import { linkStore } from './linkStore';

describe('linkStore', () => {
  it('creates, tracks clicks, and removes a short link', () => {
    const created = linkStore.create({
      targetUrl: 'https://example.com/docs',
      title: 'Example Docs',
      customCode: 'ex-test',
    });

    expect(created.code).toBe('ex-test');
    expect(created.clicks).toBe(0);

    const hit = linkStore.hit('ex-test');
    expect(hit?.clicks).toBe(1);
    expect(hit?.lastClickedAt).toBeDefined();

    const deleted = linkStore.remove(created.id);
    expect(deleted).toBe(true);
  });

  it('rejects duplicate custom aliases', () => {
    expect(() =>
      linkStore.create({
        targetUrl: 'https://github.com/Anto-Jaimes',
        customCode: 'github',
      })
    ).toThrow(/ya está en uso/);
  });
});
