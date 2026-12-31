import crypto from 'node:crypto';

export interface ShortLink {
  id: string;
  code: string;
  targetUrl: string;
  title: string;
  clicks: number;
  createdAt: string;
  lastClickedAt?: string;
}

let links: ShortLink[] = [
  {
    id: 'lnk-1',
    code: 'github',
    targetUrl: 'https://github.com/Anto-Jaimes',
    title: 'Portafolio GitHub Antonela Jaimes',
    clicks: 42,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lnk-2',
    code: 'taskflow',
    targetUrl: 'https://github.com/Anto-Jaimes/taskflow',
    title: 'Proyecto TaskFlow Kanban',
    clicks: 27,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'lnk-3',
    code: 'medibook',
    targetUrl: 'https://github.com/Anto-Jaimes/medibook',
    title: 'Proyecto MediBook Docker/K8s',
    clicks: 19,
    createdAt: new Date().toISOString(),
  },
];

export const linkStore = {
  list(search?: string): ShortLink[] {
    if (!search?.trim()) return [...links];
    const q = search.trim().toLowerCase();
    return links.filter(
      (l) =>
        l.code.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        l.targetUrl.toLowerCase().includes(q)
    );
  },

  create(input: { targetUrl: string; title?: string; customCode?: string }): ShortLink {
    const code = (
      input.customCode?.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') ||
      crypto.randomBytes(3).toString('hex')
    );

    if (links.some((l) => l.code === code)) {
      throw new Error(`El alias '${code}' ya está en uso`);
    }

    const created: ShortLink = {
      id: `lnk-${crypto.randomBytes(3).toString('hex')}`,
      code,
      targetUrl: input.targetUrl.trim(),
      title: input.title?.trim() || new URL(input.targetUrl).hostname,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };

    links.unshift(created);
    return created;
  },

  hit(code: string): ShortLink | null {
    const found = links.find((l) => l.code === code);
    if (!found) return null;
    found.clicks += 1;
    found.lastClickedAt = new Date().toISOString();
    return found;
  },

  remove(id: string): boolean {
    const before = links.length;
    links = links.filter((l) => l.id !== id);
    return links.length < before;
  },

  stats() {
    const totalLinks = links.length;
    const totalClicks = links.reduce((acc, l) => acc + l.clicks, 0);
    const topLink = [...links].sort((a, b) => b.clicks - a.clicks)[0] ?? null;
    return { totalLinks, totalClicks, topLink };
  },
};
