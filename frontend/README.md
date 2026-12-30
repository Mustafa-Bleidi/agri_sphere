# Frontend (React)

The Agri Sphere web application: public site plus the farmer, engineer and dealer dashboards. Built with React 19, React Router 7 and Vite.

## Setup

Requires Node.js 20.19 or newer.

1. `npm install`
2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the backend API (default `http://localhost:8000/api`).
3. `npm run dev`, then open `http://localhost:5173`.

Everything prefixed with `VITE_` is shipped to the browser, so never put secrets there.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

## Structure

| Folder | Contents |
| --- | --- |
| `src/styles` | Design tokens (colors, type, spacing; light and dark) and base styles |
| `src/components/ui` | Shared building blocks: buttons, fields, modals, badges, page headers |
| `src/components/layout` | Public and dashboard shells, header, footer, drawer |
| `src/components/{auth,commerce,marketing,chat,feedback}` | Feature components |
| `src/pages` | One component per route |
| `src/data` | Site copy, contact details and sample data |
| `src/api`, `src/hooks`, `src/utils`, `src/context` | API calls, hooks, helpers, app-wide state |

## Conventions

- Style with CSS Modules and the tokens in `src/styles/tokens.css`; avoid hard-coded colors.
- Start from the phone layout. Dashboards switch from the tab bar to the sidebar at 1024px.
- Use logical properties (`margin-inline`, `inset-inline-start`) so the layout also works right to left.
- Contact details, social links and legal page addresses live in `src/data/site.js`. Links left empty there stay hidden.
