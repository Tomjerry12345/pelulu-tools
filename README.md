# Pelulu Tools

Free, fan-made web tools for **Toram Online**.

🌐 **Live:** https://pelulu-tools.vercel.app

## Screenshots

| Smart Item Search                                       | EXP Calculator                                          |
| ------------------------------------------------------- | ------------------------------------------------------- |
| ![Smart Item Search](docs/screenshots/item-search.webp) | ![EXP Calculator](docs/screenshots/exp-calculator.webp) |

## Tools

| Tool                     | Description                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| ⚔️ **EXP Calculator**    | Calculate the EXP you need from Main Quests (MQ) and Side Quests, and view MQ materials. |
| 🔍 **Smart Item Search** | Search and filter equipment and crystas (xtall) by stats, item type, and more.           |

## Features

- Light / dark theme with system preference support
- Responsive, mobile-friendly UI
- In-app feedback form (bug reports, feature requests, suggestions)
- Local-only admin panel for updating item and MQ data
- SEO-ready: Open Graph / Twitter cards, sitemap, and robots.txt

## Tech Stack

[Next.js](https://nextjs.org) (App Router) · React 19 · TypeScript · Tailwind CSS v4 · [Motion](https://motion.dev) · deployed on [Vercel](https://vercel.com)

## Getting Started

```bash
git clone https://github.com/Tomjerry12345/pelulu-tools.git
cd pelulu-tools
npm install
npm run dev
```

Open http://localhost:3000.

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable                  | Description                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_CONTACT_URL` | Google Apps Script web app URL that receives feedback form submissions. Optional — without it, the feedback form shows an error on submit. |

### Scripts

| Command         | Description                                   |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Start the dev server                          |
| `npm run build` | Production build (also generates the sitemap) |
| `npm run start` | Run the production build                      |
| `npm run lint`  | Lint with ESLint                              |

## Updating data

Game data lives in `data/`:

- `data/item-searching-smart/` — equipment and crysta JSON files
- `data/exp-calculator/` — main quest EXP data

While running `npm run dev`, open `/admin` to add, edit, or delete entries through a UI. The admin panel and its API routes are **disabled outside development mode**, so they return 404 in production.

## Project structure

```
app/                  # Routes (App Router), admin panel and API routes
components/           # UI components per tool
data/                 # Game data (JSON)
lib/                  # Shared filtering utilities
public/               # Static assets
```

## Built by

**Andri Alfiandi** (also known as _Ayanokoji Kyo_ in the Toram community)
· GitHub: [@Tomjerry12345](https://github.com/Tomjerry12345)

## Credits

- Item and crysta data: [Coryn Club](https://coryn.club)
- EXP / quest data reference: [Toram Tools](https://toramtools.github.io/)

Item images are loaded directly from their original sources.

## Disclaimer

This is an unofficial fan project and is **not affiliated with Asobimo, Inc.** Toram Online and all related names, data, and images are trademarks or property of their respective owners.

## License

The source code is licensed under the [MIT License](LICENSE). Game data and images are not covered by this license.
