[English](README.md) | [简体中文](README_zh-CN.md)

# uptimeflare-ui

A redesigned front end for [UptimeFlare](https://github.com/lyc8503/UptimeFlare), the serverless uptime monitoring and status page solution running on Cloudflare Workers.

The monitoring engine, configuration format and deployment process are unchanged from upstream. Only the UI layer was replaced: Mantine was removed in favour of a self-contained CSS design system with a slate palette, grouped monitor cards, availability and heartbeat strips, and separate light/dark semantic colors.

Based on UptimeFlare by [lyc8503](https://github.com/lyc8503), Apache-2.0 licensed. Upstream history is preserved, so updates can be merged in later.

## Screenshots

Light theme:

![Light theme](docs/desktop.png)

Dark theme:

![Dark theme](docs/desktop-dark.png)

## What changed

- Design system lives in `styles/global.css`; no component library is used in the UI layer
- Sticky blurred header with site title, optional description, navigation links and a three-way theme switch (system / light / dark) persisted in `localStorage`
- Status banner tinted by overall state, with up / down / maintenance counts and a state pill
- Monitors rendered as grouped sections with a two-column card grid and per-group operational counts
- Each card shows a status dot, name, protocol label, uptime percentage, a 90-day availability strip, a recent-checks heartbeat strip, last-checked time with average and P95 latency, and a response-time chart
- Availability cells reveal per-day uptime and downtime on hover, are keyboard reachable, and open an incident detail dialog (Esc closes it)
- Semantic colors are CSS variables with light and dark variants; charts recolor when the theme changes
- Incident history page restyled with month navigation and a monitor filter
- `pageConfig.description` added for the header subtitle

## Features

Inherited from upstream:

- Up to 50 checks at 1-minute intervals, HTTP/HTTPS/TCP port monitoring
- Geo-specific checks from [310+ cities](https://www.cloudflare.com/network/)
- Up to 90 days of uptime history and uptime percentage tracking
- Custom request methods, headers and body; expected status codes and keyword checks
- Downtime notifications through [100+ channels](https://github.com/caronc/apprise/wiki) and custom webhooks
- Scheduled maintenance windows and incident history
- Optional password protection, custom domain via CNAME, JSON API for realtime status
- Multi-language UI: English, Simplified/Traditional Chinese, French, German

## Deployment

Deployment is identical to upstream. Follow the [UptimeFlare Wiki](https://github.com/lyc8503/UptimeFlare/wiki) and configure monitors and page options in `uptime.config.ts`.

This fork is based on upstream `main` and includes the fix for CVE-2026-29779 described in the [upstream security advisory](https://github.com/lyc8503/UptimeFlare/security/advisories/GHSA-36q9-v7p3-vj6v).

## Local development

```bash
npm ci
npm run dev
npm run preview
```

The index page reads monitor state from D1, so plain `next dev` cannot render it without Cloudflare bindings. Use `npm run preview` (build plus `wrangler pages dev`) for a local end-to-end run. The incident history page works without bindings.

Do not run `npm run build` while `npm run dev` is running: the build overwrites `.next` and breaks the running dev server. Delete `.next` and restart if that happens.

## Syncing with upstream

```bash
git remote add upstream https://github.com/lyc8503/UptimeFlare.git
git fetch upstream
git merge upstream/main
```

Conflicts are expected in `components/`, `pages/` and `styles/`, since those were rewritten.

## Project layout

| Path | Purpose |
| --- | --- |
| `styles/global.css` | Design tokens and all component styles |
| `util/color.ts` | Uptime color thresholds, returns theme-aware CSS variables |
| `util/useThemeVar.ts` | Reads a CSS variable and tracks theme changes |
| `components/` | Header, status banner, monitor cards, strips, chart, dialogs |
| `pages/` | Status page and incident history page |
| `worker/` | Upstream monitoring worker, unchanged |
| `uptime.config.ts` | Monitors, notifications, maintenance windows, page options |

## License

Apache License 2.0, as upstream. See [LICENSE](LICENSE).
