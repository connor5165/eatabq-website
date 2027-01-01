# Eat ABQ Website — CLAUDE.md

## Project overview
Marketing/landing site for **Eat ABQ**, a mobile app that helps people decide where to eat in
Albuquerque, NM by spinning a food-category wheel. Static site, no build step, no backend —
deployed via GitHub Pages at `eatabq.app` (repo `github.com/connor5165/eatabq-website`). See
`PRODUCT.md` for the full product brief (audience, positioning, brand rules, constraints) — read
that first for any design/copy work, it's kept up to date separately from this file.

Sibling repo `C:\Users\oster\Projects\Eat ABQ` (the Android/KMP app itself) is the source of
truth for app features/categories/copy — this site should stay consistent with it, not drift
into its own claims. That repo's `CLAUDE.md` has the full technical history if deeper detail is
ever needed.

## Tech stack
Plain HTML/CSS/vanilla JS — everything lives in `index.html` (inline `<style>`/`<script>`, no
build tooling, no framework, no dependencies to install). `privacy.html`/`terms.html` are
separate static pages. `assets/` holds screenshots, the Zia artwork, and the store badges.

## Current status (2026-09-16 notes; see the 2026-12-14 summary for the restyle)
- Hero, wheel, category chips, "How it works", Featured tab preview, screenshots, FAQ, and
  footer are all in place and current.
- The site's **13-category wheel/chip list is generated from one JS array (`CATEGORIES`)**
  defined near the bottom of `index.html`, kept in exact sync with the app's real
  `shared/commonMain/.../model/FoodCategory.kt` enum (dbKey, label, emoji, wheel color). Do
  **not** hand-edit wheel `<span>`s or category `<span class="chip">`s directly in the HTML —
  edit the `CATEGORIES` array instead, everything else (wheel conic-gradient, wheel labels, chip
  list, the "N Food Categories" heading count) derives from it. This was a deliberate fix after
  a real drift bug was found (site still showed a standalone "BBQ" chip and was missing
  "Dessert" months after the app merged/added those categories).
- The hero's mountain SVG has real snow-cap triangles that must sit exactly on the taller back
  ridge's peak vertices (`path` with fill `#8C2A45`) — if the mountains are ever redrawn, check
  that a snow-cap's apex isn't sitting behind/below where the OTHER mountain layer's silhouette
  pokes up higher at that x-coordinate (this exact bug existed before 2026-09-16 and made snow
  look "cut into" the ridge instead of tipping it).
- The hero stats strip's restaurant count (`#statRestaurants`) is fetched **live** at page load
  from the app's own public Firestore doc:
  `https://firestore.googleapis.com/v1/projects/eat-abq/databases/(default)/documents/meta/restaurants_version`
  (no API key needed — Firestore's REST API respects security rules, and `meta` is publicly
  readable per the app repo's `firestore.rules`). This doc's `count` field is already updated by
  the app's existing monthly `sync_firestore.py` refresh, so the website needs **zero pipeline
  changes** to stay current — it just reads what's already there. Falls back to a static "800+"
  if the fetch fails (offline dev, CORS issue, etc.).
- The "Spin to Decide" wheel is a real interactive demo, not just decorative: clicking it spins,
  computes which category actually landed under the pointer, and reveals a small result card
  with 3 real sample restaurants for that category (from the `SAMPLES` object, right below
  `CATEGORIES` in the script). **This data is a hand-picked static snapshot of real, current,
  well-rated restaurants per category** (pulled from `restaurants.txt` on 2026-09-16) — it will
  drift stale over time as the real catalog changes monthly. Worth refreshing every few months by
  re-running the same top-rated-per-category pull against the app repo's current
  `restaurants.txt`/`master_restaurants.json` (see that repo's `DataRefresh/` folder) — not
  automated, a manual touch-up.
- Scroll-triggered reveal animations (`.reveal` class + `IntersectionObserver`) are wired on every
  major section (stats strip, wheel, categories, how-it-works, featured, screenshots, FAQ, duke
  banner). Category chips fade in individually once their parent section reveals. Respects
  `prefers-reduced-motion`.
- "How it works" is 6 steps (Spin, Discover, Pick One, Save, Customize, Offline) — Customize
  includes a 3-dot Red/Green/Christmas theme swatch, matching the app's real theme picker.

## Key files
- `index.html` — the entire site. Structure top to bottom: nav, hero (SVG mountain scene), stats
  strip, wheel section (+ spin demo), categories, how-it-works, featured preview, screenshots,
  FAQ, duke banner, footer. All JS is one `<script>` block at the end of `<body>`.
- `privacy.html` / `terms.html` — legal pages, footer-linked, don't touch casually.
- `PRODUCT.md` — durable product context (audience, positioning, brand rules, what's true/live
  right now). Read before any content change; update it if a brand/positioning fact changes.
- `assets/` — screenshots (`screenshot-*.png`), Zia artwork (`zia-symbol.png`), official store
  badge art (`google-play-badge.png`, `app-store-badge.svg` — see PRODUCT.md for the padding/
  sizing gotchas if these are ever resized).

## Last session summary (2026-12-14): "Southwest Warm" restyle + outage fix
- **Outage (fixed, pushed `791457d`):** eatabq.app served `200` with **0-byte bodies** (ETag ending `-0`) for index, assets and /ig after the 2026-12-13 TikTok-callback deploy, so the site was blank and the store badges were invisible on phones. The repo was fine; an empty commit + push made Pages redeploy, and that fixed it. **If the site goes blank again:** `curl -sI` + `curl -s -o /dev/null -w "%{size_download}"`; if the size is 0 with ETag `-0`, push an empty commit.
- **Restyle to match the app's Southwest Warm redesign** (app branch `feature/southwest-warm`; tokens copied from `ui/theme/Palette.kt`): Bricolage Grotesque + DM Sans; sunset-gradient hero with Sandia mountains + drawn gold Zia; the wheel is now an SVG built from `CATEGORIES` (marquee bulbs, rim, gold pointer, Zia hub) overlapping the hero edge; chunky Spin button; result cards mirror the app's restaurant card (category banner). The stats strip was removed and the live count now sits under the Spin button. Category chips aim the wheel. "Make it yours" has 6 theme tiles (same names/tags as `ThemeTile.kt`) that re-theme the page (`data-theme` on `<html>`, saved in localStorage, default `auto` = Sunset/Night by `prefers-color-scheme`).
- **Mobile store links:** on Android, Play links are rewritten to an `intent://…scheme=market;package=com.android.vending;S.browser_fallback_url=…` URL, so the Play app opens directly (the web listing stalls in Instagram/FB in-app browsers). iOS uses `apps.apple.com/us/app/eat-abq/id6792827854` plus a Smart App Banner meta tag. Each badge link is a fixed-size black button, so it stays tappable even if the image fails to load. Screenshots are now WebP (2.1 MB down to 145 KB) and lazy-loaded.
- FAQ last item now says it's free to use and free to post as a business for now.

- **Follow-up same day (Connor's feedback):** desktop layout rebuilt: hero = copy + tilted phone showing the real app (`assets/app-wheel.webp`); the wheel demo moved to its own `#spin` section (wheel and Spin button sticky on the left; heading, cuisine chips and results on the right, with a dashed placeholder until the first spin). On mobile the order is head, wheel, results, chips, and the hero copy is left-aligned like the app header so the Zia has its corner. **Zia redrawn with the app's exact `drawZia()` geometry** (ZiaWatermark.kt: ring 7-8u, bars 2.1u wide with 1u gaps, inner bars 16u, outer 12.7u, every bar starting on the ring's outer edge). Header Zia uses `--zia-head` (ink #3B2218 on Sunset, as on the phone; gold on Night). The hub has the app's thin gold ring. Wheel labels are text only, like the app. Theme tile tags copied from the phone (Sunset "Always light", Auto "Default · follows your phone").
- **New screenshots** captured from the Z Fold 7 cover screen (adb at `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`, not on PATH) in Adobe Sunset, with seasonal backgrounds off: `assets/app-{wheel,results,browse,featured,themes}.webp`, cropped at y 111-2394 (status bar and system nav removed), 540px wide, q84. The old `screenshot-*.png` files were deleted.

## Next steps
- Ship the app redesign so the store build matches the site.
- Idea, parked 2027-01-01: a website tip button. Play/App Store billing can't be used on a website. Top pick is a Fourthwall donation page (its terms make it merchant of record for sales tax; 0% on donations plus card processing; confirm with support that donations are covered). Paddle, Polar and Stripe Managed Payments don't allow donations; Ko-fi leaves sales tax to the creator. Income tax is always Connor's. Website only, never linked from the app (Apple rejected the Ko-fi link).
- Optional: a Turquoise Night capture for the hero phone when the page is in Night (skipped: a notification-permission prompt was waiting on the phone).

## Instagram tracking page (2026-12-08)
`ig/index.html` (eatabq.app/ig/) redirects phones to their app store, tagged as Instagram (Play referrer + Apple campaign `instagram-bio`). It is the Instagram bio link target; keep both tags. `p/` (Instagram post captions) and `fb/` (Facebook posts) are the same page with their own tags; the Hermes post generator writes those addresses.

## Southwest Warm restyle: live (2027-01-01)
Merged `southwest-warm` into `main` and pushed at Connor's request, ahead of the app redesign (stores still had 1.4). Until the redesigned app ships, the site's screenshots, theme tiles and FAQ show things the store build doesn't have. To undo: `git revert -m 1 <merge commit>`.
