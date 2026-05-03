# Claude Hooks Hub — Web App Spec

## Context
The developer wants to build a marketplace/directory web app for Claude Code hooks — lifecycle scripts (PreToolUse, PostToolUse, Stop, etc.) that automate developer workflows. The app will display a grid of cards, each representing a hook that lives in a GitHub repo. Data is stored in a static JSON file committed to the project repo. Submissions come in via a public form that opens a pre-filled GitHub Issue for the maintainer to review. This is a Udemy course project, so approachability and clear patterns matter.

---

## Tech Stack
| Concern | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Data | `hooks.json` — static file committed to repo |
| GitHub stats | GitHub REST API (server-side, via `GITHUB_TOKEN` env var) |
| Submission | Form → GitHub Issues API (opens pre-filled issue on the project repo) |
| Deployment | Vercel |
| Icons | lucide-react (bundled with shadcn) |
| Date formatting | date-fns |
| Markdown | react-markdown + remark-gfm |
| Syntax highlight | shiki (server-side, zero client JS) |
| Forms | react-hook-form + zod |

---

## Data Model

### `hooks.json` shape
```json
[
  {
    "id": "uuid",
    "slug": "lint-on-save",
    "name": "Auto Lint on Save",
    "short_description": "Runs ESLint after every file write. Max 160 chars.",
    "long_description": "Markdown string shown on detail page.",
    "github_url": "https://github.com/owner/repo",
    "event_types": ["PostToolUse"],
    "categories": ["formatting"],
    "install_snippet": "{ ... json for .claude/settings.json ... }",
    "tags": ["eslint", "javascript"],
    "featured": false,
    "added_at": "2026-05-03T00:00:00Z"
  }
]
```

### EventType enum (maps to Claude Code lifecycle)
`PreToolUse` | `PostToolUse` | `Stop` | `Notification` | `SubagentStop`

### Category enum
`security` | `formatting` | `git` | `logging` | `notifications` | `testing` | `ai-behavior` | `devex`

### GitHub stats (fetched server-side at request time, not stored)
`stars`, `forks`, `language`, `license`, `last_pushed_at`, `avatar_url`, `topics`

---

## Pages & Routes

### `/` — Home / Browse
- Hero with tagline and "Submit a Hook" CTA
- Featured hooks row (up to 3, `featured: true` in JSON)
- Filter bar: EventType chips, Category chips, Sort dropdown (Stars / Recently Updated / Newest), Search input
- All filters reflected in URL params: `?event=PostToolUse&category=formatting&sort=stars&q=lint`
- Responsive card grid: 1 col mobile / 2 col tablet / 3 col desktop
- ISR revalidation every hour

### `/hooks/[slug]` — Detail Page
- Full hook info: name, markdown description, badges, GitHub stats bar
- Install snippet block with copy-to-clipboard button
- "View on GitHub" primary CTA
- Related hooks section (same event type, up to 4 cards)
- ISR revalidation every 6 hours (keeps GitHub stats reasonably fresh)

### `/submit` — Submit a Hook
- Form fields: GitHub URL, Hook Name, Short Description, EventTypes (multi-select), Categories (multi-select), Install Snippet (optional), Submitter GitHub username (optional)
- On GitHub URL blur: calls `/api/validate-repo` to verify the repo exists; pre-fills name/description from GitHub API
- On submit: calls `/api/submit` which uses `GITHUB_TOKEN` to open a pre-filled Issue on this project's repo via the GitHub Issues API
- No auth required
- Success state: "Submitted! We'll review and add it within 48 hours."

### `/about` — About
- What Claude Code hooks are (brief, links to Anthropic docs)
- How to submit a hook
- Link to this project's GitHub repo

---

## Components

### HookCard
```
[Owner avatar]  [EventType badge(s)]
Hook Name                        ★ 1.2k
Short description (2-line clamp)
[Category badge]  [Language dot] TypeScript
Last updated: 3 days ago
```
- Card click → `/hooks/[slug]`
- Stars formatted as `1.2k`, `4.5k`, etc.

### FilterBar
- EventType: horizontal chip group, multi-select, "All" deselects others
- Category: same pattern
- Sort: `<Select>` — Stars / Recently Updated / Newest
- Search: `<Input>` with magnifier, 300ms debounce
- "Clear filters" link appears only when filters are active
- Mobile: collapses into a bottom sheet / drawer

### EventTypeBadge (color-coded)
- `PreToolUse` → amber
- `PostToolUse` → blue
- `Stop` → red
- `Notification` → purple
- `SubagentStop` → orange

### InstallSnippet
- `<pre><code>` block with shiki syntax highlighting
- Copy button with "Copied!" → resets after 2s

---

## API Routes

### `GET /api/validate-repo?url=<github-url>`
- Calls `api.github.com/repos/{owner}/{repo}` with `GITHUB_TOKEN`
- Returns `{ valid: boolean, name: string, description: string }`
- Used by the submit form on URL input blur

### `POST /api/submit`
- Receives form payload
- Calls GitHub Issues API to open an issue on this project's repo with a structured body (all submitted fields formatted as a checklist)
- Returns `{ success: boolean }`

### `GET /api/github-stats?owner=x&repo=y`
- Fetches live stats for a single repo from GitHub API
- Called server-side during ISR rendering of detail pages

---

## File Structure

```
/
  app/
    page.tsx                      # Home/browse
    hooks/[slug]/page.tsx         # Detail page
    submit/page.tsx               # Submit form
    about/page.tsx
    api/
      validate-repo/route.ts
      submit/route.ts
      github-stats/route.ts

  components/
    HookCard.tsx
    HookCardGrid.tsx
    FilterBar.tsx
    EventTypeBadge.tsx
    CategoryBadge.tsx
    InstallSnippet.tsx
    SubmitForm.tsx
    FeaturedRow.tsx

  lib/
    hooks-data.ts       # Read/filter hooks.json; getHooks(), getHookBySlug()
    github.ts           # GitHub API fetch helpers
    types.ts            # Hook, EventType, Category TypeScript types

  constants/
    event-types.ts      # Labels, colors, descriptions per EventType
    categories.ts       # Labels and colors per Category

  data/
    hooks.json          # The source of truth — committed to git
```

---

## Submission Flow Detail
1. Developer fills `/submit` form
2. GitHub URL blur → `GET /api/validate-repo` pre-fills name/description
3. Submit → `POST /api/submit` opens a GitHub Issue on this project's repo
4. Maintainer (you) reviews the issue, adds the hook to `hooks.json`, commits and pushes
5. Vercel redeploys; ISR revalidates on next request

---

## Verification Plan
1. Run `npm run dev` — browse page loads with seeded `hooks.json` data
2. Filters and search update URL params and filter the grid correctly
3. Click a card → detail page loads with correct data and GitHub stats
4. Copy install snippet → clipboard contains correct JSON
5. Submit form: enter a valid GitHub URL → name/description pre-fill
6. Submit a hook → GitHub Issue opens on the project repo with all fields
7. Deploy to Vercel → ISR revalidation works (check via `x-nextjs-cache` header)

---

## Stretch Goals (out of scope for initial build)
- Anonymous upvotes / bookmarks
- OpenGraph dynamic image per hook (`@vercel/og`)
- Full-text search via Supabase once JSON grows past ~200 hooks
- Weekly "new hooks" digest email via Resend
- `claude hooks install <slug>` CLI command
