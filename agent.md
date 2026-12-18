# AGENT.md

## Purpose

This repository contains the `iMarc` website and a separate admin tool used to edit and publish blog content.
Use this file as the quick-start guide before making changes.

## Project Overview

- Root project: an Eleventy 3 static site.
- Nested project: `imarc-admin/`, a Blazor Server admin app for editing posts in a separate managed clone of this repo.
- Primary content model: Markdown posts with YAML front matter under `src/posts/`.
- Primary output: generated static site in `_site/`.

## Root Site Architecture

- `src/posts/*.md`: blog posts. These are the main content source.
- `src/pages/*.md`: standalone pages such as About and Projects.
- `src/_includes/base.njk`: global page shell, navigation, metadata, GoatCounter script, shared assets.
- `src/_includes/post.njk`: default post layout.
- `src/index.njk`: paginated home page using `collections.posts`.
- `src/archive.njk`: full archive page.
- `src/search/index.njk`: client-side search UI.
- `src/search-index.json.njk`: generated search index consumed by the search page.
- `src/feed.njk` and `src/sitemap.njk`: RSS and sitemap generation.
- `src/tags.njk`: tag archive generation.
- `src/_data/site.js` and `src/_data/metadata.json`: site-wide title, description, and canonical URL data.
- `.eleventy.js`: Eleventy configuration, Markdown setup, passthrough copies, filters, collections, and shortcodes.
- `static/`: static assets such as CSS, JS, images, and icon files.
- `uploads/`: media files copied through to `/wp-content/uploads`.
- `scripts/`: one-off maintenance and migration scripts, including the WordPress import script.

## Important Eleventy Behaviors

- Posts are collected from `src/posts/**/*.md` and sorted newest first.
- Post permalinks are computed in `src/posts/posts.11tydata.js` as `/{yyyy}/{MM}/{dd}/{slug}/` unless front matter already defines `permalink`.
- Markdown uses `markdown-it` with raw HTML enabled and footnotes support.
- `uploads/` is published as `/wp-content/uploads`.
- `static/` is copied through unchanged.
- The custom paired `{% compare %}` shortcode turns two Markdown images into a before/after slider.
- Search is entirely static: the JSON index is generated at build time and filtered client-side in the browser.

## Content Conventions

- Treat existing post URLs as stable. Be careful when changing `date`, `slug`, or explicit `permalink`.
- Existing posts are single Markdown files in `src/posts/`; there are no per-post folders in source.
- Front matter commonly includes `title`, `date`, `slug`, `layout`, `excerpt`, `categories`, `tags`, and sometimes legacy keys such as `wordpress_id`.
- Preserve unknown front matter keys unless there is a good reason to remove them.
- Media referenced in posts should use `/wp-content/uploads/...` paths, not raw `uploads/...` paths.

## Commands

From the repo root:

- `npm run dev`: start Eleventy in serve mode.
- `npm run build`: build the static site into `_site/`.
- `npm run migrate`: convert a WordPress export to Markdown using `scripts/wp-export-to-md.js`.
- `npm run rebuild`: rerun migration and then rebuild the site.

From `imarc-admin/`:

- `dotnet run --project src/ImarcAdmin/ImarcAdmin.csproj`: run the admin UI locally.
- `dotnet run --project tests/ImarcAdmin.Specs/ImarcAdmin.Specs.csproj`: run the lightweight offline specs.

## Admin App Overview

The admin app is not the public site. It is an internal editing tool that works against a separate clean clone of the blog repo.

- `imarc-admin/src/ImarcAdmin/Program.cs`: app startup, DI, static routes, health endpoint, temp upload routes, preview asset routes.
- `imarc-admin/src/ImarcAdmin/Services/GitContentRepository.cs`: core workflow for listing, loading, publishing, and deleting posts via git.
- `imarc-admin/src/ImarcAdmin/Services/FrontMatterService.cs`: parse and serialize post front matter while preserving unknown fields.
- `imarc-admin/src/ImarcAdmin/Services/PostEditorStateService.cs`: slug and permalink editing behavior.
- `imarc-admin/src/ImarcAdmin/Services/TempUploadService.cs`: staged upload handling before publish.
- `imarc-admin/src/ImarcAdmin/Services/MarkdownPreviewService.cs`: live preview rendering and staged upload rewriting.
- `imarc-admin/src/ImarcAdmin/Pages/PostEditor.razor`: main editing UI.
- `imarc-admin/src/ImarcAdmin/appsettings.json`: production-style defaults for the managed clone path and push behavior.
- `imarc-admin/src/ImarcAdmin/appsettings.Development.json`: local development overrides. In development, pushing is disabled.

## Admin App Rules

- The managed clone must be clean before the admin app will operate.
- The app refreshes from `origin/main` before listing posts, opening a post, publishing, or deleting.
- Publishing and deleting are blocked if the repo head changed after the editor was opened.
- New posts are saved as `src/posts/<slug>.md` in the managed clone.
- Uploaded images are staged temporarily, then committed into `uploads/YYYY/MM/` on publish.
- Do not point the admin app at this working repository unless you explicitly want it acting as the managed clone.

## Safe Editing Guidance

- Prefer editing source files under `src/`, `static/`, `scripts/`, and `imarc-admin/src/`.
- Do not edit `_site/`; it is generated.
- Do not edit `imarc-admin/bin/`, `imarc-admin/obj/`, or `node_modules/`; they are generated.
- Be cautious with large-scale search/replace in posts because canonical URLs, excerpts, and old media paths matter.
- If changing shared layout or CSS, check both normal pages and post pages.
- If changing permalink logic, verify archive pages, tag pages, RSS, sitemap, and search still point to valid URLs.
- If changing admin serialization or editor logic, run the offline specs afterward.

## Verification

These commands were validated in this workspace on August 12, 2026:

- Root site: `npm run build`
- Admin specs: `dotnet run --project tests/ImarcAdmin.Specs/ImarcAdmin.Specs.csproj`

The .NET run emitted an offline NuGet vulnerability warning because network access was unavailable, but the spec suite still passed.

## Good First Places To Look

- For site rendering issues: `.eleventy.js`, `src/_includes/base.njk`, `src/_includes/post.njk`, `static/css/site.css`
- For missing or broken post URLs: `src/posts/posts.11tydata.js`
- For search issues: `src/search/index.njk`, `src/search-index.json.njk`
- For content migration work: `scripts/wp-export-to-md.js`
- For admin publish behavior: `imarc-admin/src/ImarcAdmin/Services/GitContentRepository.cs`
