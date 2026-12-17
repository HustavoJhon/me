<a id="readme-top"></a>

<br />
<div align="center">
  <a href="https://hustavojhon.vercel.app">
    <img src="./public/favicon.svg" alt="Logo" width="100" height="100">
  </a>

  <h3 align="center">Portfolio</h3>

  <p align="center">
    My personal website and printable CV, in Spanish: projects, skills, experience, education, certificates, events and GitHub activity.<br>
    <a href="https://hustavojhon.vercel.app">hustavojhon.vercel.app</a>
  </p>

![Astro](https://img.shields.io/badge/Astro-BC52EE.svg?style=for-the-badge&logo=Astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Json](https://img.shields.io/badge/JSON-000000.svg?style=for-the-badge&logo=JSON&logoColor=white)

---

</div>

Static site built with Astro 7 and Tailwind CSS 4: a home page that also prints as a CV, a curated projects page and a Markdown blog. CV content comes from `cv.json`, projects from `src/data/projects.ts` and articles from `src/content/blog/`.

## Getting started

Requirements: Node.js 24+ and pnpm (the version is pinned in `package.json` → `packageManager`).

```bash
pnpm install
pnpm dev        # http://localhost:4321
```

### Content

Edit `cv.json`. Certificates listed there link to PDFs in `public/certificates/`; keep each entry's title, issuer and date identical to what is printed on the certificate.

### Education, certificates and events

The Educación, Certificaciones and Eventos sections read typed data from `src/data/trajectory/`, joined with `cv.json` by URL: `cv.json` keeps the facts printed on each document, these files add what I learned and where I use it. No component needs to change to add content.

- **Certificate**: add it to `cv.json` (PDF in `public/certificates/`), then an entry in `certificates.ts` with the same `url`: platform, category, hours as printed, a first-person `summary`, `skills`, `tech` and `applied` (only real projects or work). The platform's count and areas update by themselves.
- **Platform**: `platforms.ts`. Its `issuers` must match the `issuer` of its certificates in `cv.json`.
- **Event**: `events.ts`. If it has a certificate in `cv.json`, point to it with `certificate` (its URL) so it is listed once. Set `participation` only when a document confirms it.
- **Institution**: `education.ts`, matched to `cv.json` `education` by `url` (dates, area and study type come from there).
- **Logos**: `{ kind: "letters", text: "UC" }` draws block letters (`src/lib/ascii/block-font.ts`, A–Z); `{ kind: "art", lines: [...] }` takes hand-drawn lines of equal width.

Leave a field empty rather than guessing: `pnpm dev` marks empty fields with "TODO: completar", the production build hides them. `pnpm test` checks that every `cv.json` certificate is described once, every PDF exists and every technology id is known.

### Projects

Projects live in `src/data/projects.ts`, a typed list curated by hand from public GitHub repositories. Nothing is fetched from GitHub at build time. To add one, append an entry:

- `tech` takes technology ids from `src/lib/tech/index.ts`; an unknown id fails `astro check`.
- `image` must be a real screenshot of the project, saved as WebP in `public/projects/` (about 960 px wide).
- `demo` only for a deployment that is online; `status` only when the repository states it, with `source` pointing there.
- `featured: true` puts the project first on `/projects` and on the home page (the first four).

Do not add star counts or other figures that go stale. `pnpm test` checks ids, links, images and technologies.

### Technology logos

`src/lib/tech/index.ts` is the single registry of technologies shown in skills, work experience and projects. Logos come from [Simple Icons](https://simpleicons.org) (CC0); C# and Java, which Simple Icons no longer ships, come from [Devicon](https://devicon.dev) (MIT) in `src/lib/tech/devicon.ts`. Logos are monochrome and take their brand colour on hover, only where that colour has 3:1 contrast on the Gruvbox background. Skills in `cv.json` are matched to logos by name or alias.

### Blog

Posts are Markdown (`.md`) or MDX (`.mdx`) files in `src/content/blog/`. The file name is the URL: `mi-articulo.md` is published at `/blog/mi-articulo/`. Files starting with `_` are ignored.

```md
---
title: Título del artículo
description: Una o dos frases; es el extracto del listado y la descripción para buscadores.
pubDate: 2026-12-05
updatedDate: 2026-12-10   # optional
tags: [rust, linux]       # optional
draft: false              # optional; true hides the post in production
cover:                    # optional
  src: ./portada.webp     # relative to the post file
  alt: Descripción de la imagen
---
```

The front matter is validated with Zod (`src/content.config.ts`); a wrong field fails the build. `src/content/blog/plantilla-de-articulo.md` is a draft showing every element the blog styles (tables, lists, code, quotes): copy it to start a post.

Workflow:

1. `pnpm dev` and write the post with `draft: true`. Drafts are listed only in the dev server, marked "Borrador".
2. Check it at `http://localhost:4321/blog/`.
3. Set `draft: false`, run `pnpm build` and commit.

Each published post gets its page with reading time and a table of contents (from three `##`/`###` headings), Open Graph article tags and `BlogPosting` structured data, an entry in `/rss.xml` and in `/sitemap.xml`, and the three newest appear on the home page. Code blocks use Shiki with Gruvbox light and dark themes, adjusted in `astro.config.mjs` so every token colour meets WCAG AA.

### Colour themes

Set `basics.theme` in `cv.json` to one of the themes in `public/themes/themes.css` (red, blue, green, cyber, gruvbox or default), each with a dark variant, or add your own. Tailwind exposes them as `skin-*` utilities, mapped in `src/styles/global.css`.

### ASCII interface

The site is drawn as a terminal: one monospaced grid, frames made of characters, prompts and an editor-style status line.

- **Font.** JetBrains Mono (OFL), self-hosted in `public/fonts/` as a variable subset with box-drawing and block glyphs, so every frame character comes from the same font. Ligatures are off: they would merge characters of the ASCII art.
- **Tokens.** `src/styles/global.css` defines the terminal colours (`term-*` utilities: yellow, orange, green, aqua, blue, red, purple, magenta, pink, frame, soft) for light and dark. Accents are purple and pink, with yellow as a secondary colour (dates). Text colours reach WCAG AA on the fill and on panels; frames are decorative (3:1).
- **Frames.** `src/components/ascii/AsciiFrame.astro` draws a box with variants `single`, `double`, `heavy`, `rounded`, `ascii` and `dashed`, a title and labels set into the border, and `FrameDivider.astro` for `├──┤` rows; `AsciiRule.astro` draws horizontal rules. Corners are glyphs and straight runs are strings of glyphs cut by `overflow: hidden` (`src/styles/ascii.css`), so frames fit any width without stretching characters or scrolling sideways. The glyph sets live in `src/lib/ascii/frames.ts`; a test keeps the stylesheet in sync. Conventions: double for windows (home), single/dashed for cards, rounded for panels, heavy for code blocks.
- **Code blocks.** A Shiki transformer (`src/lib/ascii/code-frame.ts`) frames every Markdown code block with its language; post pages add a copy button.
- **Mascots.** ASCII characters drawn as 3D solids by one engine, `src/lib/ascii/mascots/engine.ts`: each character cell casts a ray, the character's tracer returns the surface and its material, and lighting and depth pick a character from the material's ramp. A character (`src/lib/ascii/mascots/characters/`) only defines its geometry, materials, pose over time and particles; `registry.ts` lists them. Everything is a pure function of time, so the build renders the static frame shown without JavaScript, canvas or under reduced motion. `src/components/ascii/Mascot.astro` shows one, and animates it on a canvas only while it is visible (30 fps; 20 fps and fewer cells on small or slow devices), with a pause button:

  ```astro
  <Mascot mascot="pacman" />
  <Mascot mascot={{ character: "pacman", size: "small", density: "medium", accent: "pink", animation: false }} />
  ```

  A project picks one with `mascot` in `src/data/projects.ts` (an id or a configuration); it fills the card's preview strip when there is no screenshot. A post picks one with `mascot` in its front matter (validated by `src/lib/ascii/mascots/schema.ts`); it appears beside the title from tablet widths up.

  Identity colours per character and the accents (purple, pink, green, which colour trails and particles) live in `src/styles/global.css`. To add a character, write its file against `types.ts`, register it and give it colours there.
- **Pac-Man.** A sphere with a moving wedge-shaped mouth, pellets eaten on each bite and a particle trail.
- **Penguin.** Ellipsoids for the body, head, beak, flippers, feet and tail, with a pale belly and face; the head and flippers move on their own joints (`src/lib/ascii/mascots/geometry.ts`). It waddles, turns, looks around, blinks and now and then flaps, with a few snowflakes falling around it.

## Commands

|     | Command                 | Action                                                          |
| :-- | :---------------------- | :-------------------------------------------------------------- |
| ⚙️  | `dev` or `start`        | Launches a local development server at `localhost:4321`.        |
| ⚙️  | `build`                 | Type-checks (`astro check`) and creates a production build in `./dist/`. |
| ⚙️  | `preview`               | Serves the production build locally.                            |
| 🧪  | `test`                  | Runs the unit tests (Node's built-in test runner).              |
| 🔄  | `contributions:update`  | Refreshes the committed GitHub contributions snapshot.          |

## Deployment

The site is deployed by Vercel's Git integration (no `vercel.json`; Vercel detects Astro and uses pnpm from `packageManager`):

- **Every push to `main` deploys to production automatically** (hustavojhon.vercel.app).
- Pushes to any other branch, such as `dev`, create preview deployments only.

Work on `dev` and merge into `main` only when the change is ready to go live.

## GitHub contributions data

The contribution graph never depends on GitHub being available at build time.

- `src/data/contributions.json` is a committed, validated snapshot (one entry per year, with the date it was fetched).
- During `astro build`/`astro dev` only the **current year** is refreshed from GitHub (8 s timeout). If the request fails, times out or the HTML does not validate (complete year, daily counts summing to the total), the snapshot is used and a `[contributions]` warning is logged. The page always shows the real date of the data it renders.
- Set `CONTRIBUTIONS_OFFLINE=1` to skip the network entirely.

Refresh the snapshot (e.g. at the start of a new year) and commit the result:

```bash
pnpm contributions:update             # every year with activity
pnpm contributions:update 2025 2026   # specific years only
```

Only years that pass validation are written; failed years keep their previous data. Parser and loader tests: `pnpm test`.
