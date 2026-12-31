import express from 'express';
import cors from 'cors';
import { initTRPC } from '@trpc/server';
import * as trpcExpress from '@trpc/server/adapters/express';
import { z } from 'zod';
import { linkStore } from './store/linkStore';

const t = initTRPC.create();

export const appRouter = t.router({
  health: t.procedure.query(() => ({
    status: 'ok',
    service: 'urlspark-trpc-backend',
    timestamp: new Date().toISOString(),
  })),

  listLinks: t.procedure
    .input(z.object({ search: z.string().optional() }).optional())
    .query(({ input }) => linkStore.list(input?.search)),

  stats: t.procedure.query(() => linkStore.stats()),

  createLink: t.procedure
    .input(
      z.object({
        targetUrl: z.string().url('Debe ser una URL válida (https://...)'),
        title: z.string().max(100).optional(),
        customCode: z.string().max(32).optional(),
      })
    )
    .mutation(({ input }) => linkStore.create(input)),

  deleteLink: t.procedure
    .input(z.object({ id: z.string().min(1) }))
    .mutation(({ input }) => ({ deleted: linkStore.remove(input.id) })),
});

export type AppRouter = typeof appRouter;

const app = express();
app.use(cors());
app.use(express.json());

app.use(
  '/trpc',
  trpcExpress.createExpressMiddleware({
    router: appRouter,
  })
);

app.get('/r/:code', (req, res) => {
  const link = linkStore.hit(String(req.params.code));
  if (!link) {
    res.status(404).json({ error: 'Enlace corto no encontrado' });
    return;
  }
  res.redirect(302, link.targetUrl);
});

const PORT = Number(process.env.PORT) || 4008;
app.listen(PORT, () => {
  console.log(`URLSpark tRPC API running on http://localhost:${PORT}/trpc`);
});
