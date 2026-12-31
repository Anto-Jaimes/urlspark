import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Check, Copy, ExternalLink, Link2, Trash2 } from 'lucide-react';

interface ShortLink {
  id: string;
  code: string;
  targetUrl: string;
  title: string;
  clicks: number;
  createdAt: string;
}

interface LinkStats {
  totalLinks: number;
  totalClicks: number;
  topLink: ShortLink | null;
}

async function trpcQuery<T>(proc: string, input?: unknown): Promise<T> {
  const qs = input !== undefined ? `?input=${encodeURIComponent(JSON.stringify(input))}` : '';
  const res = await fetch(`/trpc/${proc}${qs}`);
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || 'Error en consulta tRPC');
  }
  return json.result.data as T;
}

async function trpcMutate<T>(proc: string, input: unknown): Promise<T> {
  const res = await fetch(`/trpc/${proc}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || 'Error en mutación tRPC');
  }
  return json.result.data as T;
}

export default function App() {
  const queryClient = useQueryClient();
  const [targetUrl, setTargetUrl] = useState('');
  const [title, setTitle] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const linksQuery = useQuery({
    queryKey: ['links'],
    queryFn: () => trpcQuery<ShortLink[]>('listLinks'),
  });

  const statsQuery = useQuery({
    queryKey: ['stats'],
    queryFn: () => trpcQuery<LinkStats>('stats'),
  });

  const createMutation = useMutation({
    mutationFn: (payload: { targetUrl: string; title?: string; customCode?: string }) =>
      trpcMutate<ShortLink>('createLink', payload),
    onSuccess: () => {
      setTargetUrl('');
      setTitle('');
      setCustomCode('');
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['links'] });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo crear el enlace');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => trpcMutate<{ deleted: boolean }>('deleteLink', { id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['links'] });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!targetUrl.trim()) return;
    createMutation.mutate({
      targetUrl: targetUrl.trim(),
      title: title.trim() || undefined,
      customCode: customCode.trim() || undefined,
    });
  }

  function copyShortUrl(link: ShortLink) {
    const full = `${window.location.origin}/r/${link.code}`;
    void navigator.clipboard.writeText(full);
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">URLSpark</h1>
              <p className="text-xs text-slate-400">
                React 19 + TanStack Query · tRPC + Zod + Vitest
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
            <BarChart3 className="h-3.5 w-3.5" />
            {statsQuery.data?.totalClicks ?? 0} clics totales
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6">
        {/* KPIs */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Enlaces activos</p>
            <p className="mt-1 text-2xl font-bold text-white">{statsQuery.data?.totalLinks ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Clics registrados</p>
            <p className="mt-1 text-2xl font-bold text-cyan-400">{statsQuery.data?.totalClicks ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Más popular</p>
            <p className="mt-1 truncate text-base font-bold text-emerald-400">
              {statsQuery.data?.topLink ? `/r/${statsQuery.data.topLink.code}` : '—'}
            </p>
          </div>
        </div>

        {/* Shortener Form */}
        <form
          onSubmit={handleSubmit}
          className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 md:grid-cols-12"
        >
          <input
            type="url"
            required
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://tu-url-larga.com/articulo"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500 md:col-span-5"
          />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título (opcional)"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500 md:col-span-3"
          />
          <input
            type="text"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="Alias (ej. mi-repo)"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-500 md:col-span-2"
          />
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50 md:col-span-2"
          >
            {createMutation.isPending ? 'Creando...' : 'Acortar'}
          </button>

          {errorMsg && (
            <p className="text-xs text-rose-400 md:col-span-12">{errorMsg}</p>
          )}
        </form>

        {/* Links List */}
        <div className="space-y-3">
          {(linksQuery.data ?? []).map((link) => (
            <div
              key={link.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <a
                    href={`/r/${link.code}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-bold text-cyan-400 hover:underline"
                  >
                    /r/{link.code}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                    {link.clicks} clics
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-white">{link.title}</p>
                <p className="truncate text-xs text-slate-500">{link.targetUrl}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyShortUrl(link)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500"
                >
                  {copiedId === link.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar
                    </>
                  )}
                </button>
                <button
                  onClick={() => deleteMutation.mutate(link.id)}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
