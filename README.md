# admin-dashboard-ui

A clean, responsive admin dashboard UI for **Orbitly**, a fictional subscription business. Built with React, Tailwind CSS, Recharts and Lucide icons.

> **Sample data only.** Orbitly is not a real company. Every name, email address (reserved `example.com` / `.org` / `.net` domains), order and figure in this project is generated and fictional. Nothing here represents real people or real business results.

**Live demo:** _coming soon_ (replace with your deployed URL, for example `https://your-project.vercel.app`)

---

## Purpose

This project is a front-end template for a SaaS admin panel. It shows how to build the common pieces of an internal dashboard (KPIs, charts, searchable tables, filters, forms, theming) with a consistent design system and no backend. Use it as a portfolio piece, a starting point for a real admin app, or a reference for Tailwind CSS v4 patterns.

## Features

| Area | What you get |
| --- | --- |
| **Overview** | 4 KPI cards with change vs the previous period, revenue / signups area chart, recent activity feed, quick actions |
| **Users** | Searchable table (Name, Email, Status, Date, Actions), status filter, sortable columns, pagination with page size, add / edit (with validation) / delete with confirmation, **CSV export** of the current filtered and sorted list |
| **Orders** | Status filter tabs (All, Pending, Completed, Cancelled) with counts, search, sortable table on desktop, card list on mobile, table/card view toggle, pagination |
| **Settings** | Profile form with inline validation (required fields, email, phone, URL, bio length), dirty-state Save / Reset, **Dark / Light theme toggle**, notification preference switches |
| **Layout** | Fixed sidebar navigation, slide-in mobile sidebar with overlay, sticky topbar with global user search, theme toggle and profile |
| **Chart date range** | 7D, 30D, 90D, 12M presets plus a custom From / To date picker; long ranges switch to weekly totals |
| **Notifications** | Dropdown panel with unread badge, mark one / all as read, dismiss, closes on outside click or Escape |
| **Empty states** | Friendly empty state with a "Clear filters" action whenever a search or filter returns nothing |
| **Theme** | Dark / light mode saved to `localStorage`, follows the OS setting by default, no flash on load |
| **Responsive** | Works from 360px phones to wide desktops; tables hide secondary columns on small screens |
| **Accessibility** | Semantic tables, `aria-sort` on sortable headers, labelled controls, keyboard focus rings, Escape closes dialogs |

## Tech stack

- [React 19](https://react.dev) with [React Router 7](https://reactrouter.com)
- [Vite 8](https://vite.dev) for dev server and builds
- [Tailwind CSS 4](https://tailwindcss.com) via `@tailwindcss/vite` (class-based dark mode)
- [Recharts 3](https://recharts.org) for the chart
- [Lucide React](https://lucide.dev) for icons

No backend: all data comes from `src/data/sampleData.js` and changes (add, edit, delete, profile save) live in memory until you reload.

## Getting started

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Build for production (output in dist/)
npm run build

# 4. Preview the production build locally
npm run preview
```

### Deploying

The build output in `dist/` is a static single-page app. When hosting it, rewrite unknown paths to `index.html` so routes like `/users` work on refresh (Vercel and Netlify both support this with a one-line rewrite rule).

## Project structure

```
src/
├── components/
│   ├── layout/        Layout, Sidebar (desktop + mobile drawer), Topbar, NotificationPanel
│   └── ui/            Avatar, StatusBadge, Pagination, SortableHeader, SearchInput,
│                      EmptyState, Modal, ConfirmDialog, Field, PageHeader
├── context/           ThemeContext, ToastContext, ProfileContext
├── data/              sampleData.js (fictional seeded data), columns.js (CSV columns)
├── hooks/             useSortableData, useClickOutside
├── pages/             Overview, Users, Orders, Settings, NotFound
├── utils/             csv.js, format.js, validation.js
├── App.jsx            Routes (pages are lazy-loaded)
├── main.jsx
└── index.css          Tailwind import, theme tokens, reusable component utilities
```

## Screenshots

Screenshots live in `docs/screenshots/`. Replace them with your own after making changes.

| Overview (light) | Overview (dark) |
| --- | --- |
| ![Overview light](docs/screenshots/overview-light.png) | ![Overview dark](docs/screenshots/overview-dark.png) |

| Users | Orders |
| --- | --- |
| ![Users](docs/screenshots/users.png) | ![Orders](docs/screenshots/orders.png) |

| Settings (dark) | Mobile |
| --- | --- |
| ![Settings](docs/screenshots/settings.png) | ![Mobile](docs/screenshots/mobile.png) |

## Customising

- **Brand color:** edit the `--color-brand-*` tokens in `src/index.css`.
- **Data:** replace the generators in `src/data/sampleData.js` with API calls. Keep the same field names and the pages work unchanged.
- **Navigation:** add routes in `src/App.jsx` and items in `NAV_ITEMS` in `src/components/layout/Sidebar.jsx`.

## License

MIT. Free to use as a starting point for your own projects.
