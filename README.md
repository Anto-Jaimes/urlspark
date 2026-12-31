# ⚡ URLSpark — Link Shortener & Analytics (React + TanStack Query + tRPC + Vitest)

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat&logo=reactquery&logoColor=white)
![tRPC](https://img.shields.io/badge/tRPC-2596BE?style=flat&logo=trpc&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat&logo=vitest&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

🇺🇸 **English:** Full-stack URL shortener and click analytics dashboard built with **React 19 + TanStack Query + Tailwind CSS** on the frontend and **tRPC + Zod + Express + Vitest** on the backend. Supports custom aliases, real HTTP `302` redirects (`/r/:code`), click analytics, and automated Vitest unit tests.

🇪🇸 **Español:** Acortador de enlaces y dashboard de analíticas construido con **React 19 + TanStack Query + Tailwind CSS** en el frontend y **tRPC + Zod + Express + Vitest** en el backend. Soporta alias personalizados, redirecciones HTTP `302` reales (`/r/:code`), conteo de clics y pruebas unitarias con Vitest.

---

## 🔌 tRPC Procedures & Redirect Route

- `GET /trpc/health` — Service status
- `GET /trpc/listLinks` — List shortened links
- `GET /trpc/stats` — Total links, total clicks & top link
- `POST /trpc/createLink` — Validate with Zod & create short link
- `POST /trpc/deleteLink` — Delete short link
- `GET /r/:code` — Increment click counter & `302` redirect to target URL

---

## 🚀 Quick Start & Tests

```bash
# 1. Backend (tRPC + Vitest)
cd backend && npm install && npm test && npm run dev

# 2. Frontend (React + TanStack Query)
cd frontend && npm install && npm run dev
```
