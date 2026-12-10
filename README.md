# NYRA EVENT MANAGEMENT CENTER

A responsive editorial website built with Next.js App Router, TypeScript and locally stored photographs and fonts. The site is local only; nothing has been published or connected to a domain.

## Official business information

The official name is **NYRA EVENT MANAGEMENT CENTER**, at **22B, HIG Colony, Phase 1, Nolambur**, with **+91 6379916603** and **+91 9566110405** as clickable contact numbers. The owner confirmed **+91 6379916603** is WhatsApp-enabled. No business email, hours or social accounts have been supplied.

- `src/content/site.ts` centralizes the business name, address, two phone numbers, confirmed WhatsApp number, address-search map and directions URL.
- `src/content/event-categories.ts` contains the three official primary categories and all thirteen occasion types. Their `/events/<category>` pages lead to the existing eleven service/package pages. Package selection from an occasion retains that context in the shared saved plan; existing packages, prices and calculations remain unchanged.
- `src/lib/contact.ts` builds click-to-call and encoded WhatsApp links. Empty-plan enquiries use the supplied opening message exactly. When a saved plan exists, the message also includes its packages, date, location, guests, overall budget, estimates and custom requirements. Links only open a prefilled conversation; the visitor chooses whether to send it.
- `src/components/WhatsAppEnquiry.tsx` provides the shared contact action and floating button. It sits above the saved-budget dock on package pages. The existing recipient-selecting WhatsApp share is also preserved.
- The redesigned contact page includes all requested enquiry fields and optional required-service checkboxes. The server validates those service IDs and includes their names in the outgoing enquiry. Email delivery still requires the existing server environment variables; unconfigured delivery never reports success. Calling and WhatsApp work independently.
- `src/lib/metadata.ts` emits LocalBusiness JSON-LD using the official name, address and both contact points. No coordinates, hours, reviews, email or social profiles are invented. `SITE_URL` still controls canonical and deployment URLs.
- `src/app/business.css` adds responsive editorial styling for the contact page, occasion pages, footer and floating enquiry action. No new dependencies are required for this update.

## Event planning platform

The existing editorial site now includes a shared, browser-local planning platform. It adds eleven dedicated service pages, four package tiers per service, customisation, sample venue discovery, saved inspiration, an eleven-step builder, a dashboard, rule-based budget suggestions and downloadable PDF proposals. **All package prices, factors, sample venues and package scopes are demonstration content requiring business approval before launch.** These are not vendor partnerships or confirmed services. Selecting a package is planning only, never a booking.

| Route | Purpose |
| --- | --- |
| `/curate-your-event` | Eleven-step event builder with optional categories and a live saved budget summary |
| `/my-event` | Edit event details, inspect individual costs, remove services, manage the mood board, review suggestions and export/share the proposal |
| `/services/photography-videography` | Photography/film options and crew, coverage, deliverable and album comparisons |
| `/services/food-catering` | Dietary preferences, cuisine, meal services, guest count, serving style and catering estimate |
| `/services/stage-decoration` | Ten concept themes, galleries, saved inspiration, dimensions, flowers and styling requirements |
| `/services/venue-capacity` | Venue-sourcing packages and eight explicitly fictional venue directions, with location, budget, capacity and facility filters |
| `/services/bridal-makeup-styling` | Looks, techniques, styling, groom and family options |
| `/services/entertainment-music` | Artists/formats, performance duration and budget preferences |
| `/services/digital-invitations` | Nyra Invites packages and a live interactive invitation demonstration |
| `/services/lighting-sound` | Sound, technical production and lighting options |
| `/services/guest-hospitality` | Guest assistance, rooms/nights allowances and arrival requirements |
| `/services/return-gifts` | Per-gift pricing, quantities and packaging |
| `/services/complete-event-management` | Coordination fees, scope and additional-event support |
| `/nyra-invites` | Shortcut to the digital invitation service |

Every service is linked from the homepage directory and the Services navigation menu. The previous service overview, portfolio and Design Your Event lookbook remain available.

### Central content and calculations

- `src/content/planning.ts` holds the service catalogue, tier prices, per-unit add-ons, inclusions, comparison data, themes and factors, sample venue data, and estimate allowances. Edit and approve this before going live. Service IDs and option IDs are stable references used in saved drafts; changing them can invalidate old drafts.
- `src/lib/plan.ts` owns the shared Zod schema, estimate engine, rule-based recommendations and proposal text. Server enquiry delivery uses the same engine and recalculates amounts instead of trusting client totals.
- `src/components/planning/` holds reusable package cards, comparison tables, controls, venue filters, builder/dashboard, invitation demo, summary and proposal actions. `src/app/planning.css` extends the existing visual language.
- New source images are in `public/images/services/`; some categories and theme galleries reuse the licensed reference photography. Replace paths and accurate alt text in the catalogue. Credits and licences are in `public/images/CREDITS.md`.

Calculation rules:

- Catering = rounded (base plate price × diet × cuisine × serving factors + additional paid per-plate items) × guests × selected meal services. The demo uses the same meal allowance for breakfast, lunch and dinner; actual menus may be quoted differently. Included items are not charged again.
- Décor = rounded (package × theme × stage-size × flower factors) + paid extras. Custom text requirements do not change a price automatically.
- Photography, lighting, invitations and management = tier + paid extras. Coverage/crew changes and bespoke scope require a quotation. Management is a coordination fee; it does not bundle the other selected categories.
- Venue = coordination package + extras + the selected sample venue rental. Without a sample rental, a warning says the actual rental is still missing. Facilities and listing capacities are invented example data, never availability claims.
- Entertainment = (tier + paid extras) × requested hours / two base hours.
- Styling adds the configured allowance per look beyond the tier's included count. Hospitality adds rooms × nights × the configured room-night allowance, separately from coordination fees. Gifts use (unit tier + paid unit extras) × gift quantity.
- Bespoke remains unpriced and is excluded from the priced subtotal. Unknown guest counts, missing rental and other incomplete details are flagged; the interface does not claim a complete final cost. Taxes, travel, unselected services, availability and custom scope are excluded until confirmed.

Recommendations are transparent rules, not an AI backend: try Essential tiers without paid extras for selected services and core planning categories, retain their current custom preferences, omit skipped categories, and include only estimates that fit the entered budget. Missing requirements or unaffordable categories are disclosed. “Use this combination” replaces selected packages with the displayed list after the visitor chooses it; it preserves event details and the mood board. Upgrade suggestions are checked individually against the remaining allowance and update after each change.

### Storage, exports and enquiry

The `nyra-event-plan-v1` localStorage entry stores a versioned event draft, selections, requirements, skipped categories and inspiration. It is not an account, shared guest list or cloud backup. Refreshing retains the plan; another browser/device will not have it. A dashboard reset asks for confirmation. Invalid or unavailable browser storage has a visible fallback and does not prevent planning for the current visit.

PDF generation uses lazily loaded jsPDF and the local DM Sans font. It creates a real paginated PDF with event details, line-item estimates, requirements, subtotal and confirmation notices. WhatsApp sharing is initiated by the visitor and requires a second explicit choice to continue; the visitor selects the recipient. No message is sent automatically.

Quotation and consultation actions open the existing contact form with a visible optional “Include my saved event plan” selection. Visitors can review/edit the plan or turn off inclusion. The validated plan is recalculated on the server and added to the plain-text enquiry email; no new email credentials are needed. Consultation is a request, not a scheduled appointment. Unconfigured email remains explicitly unavailable and never reports a simulated send.

Nyra Invites demonstrates editable occasion/title/date/city, countdown, a real map link, generated QR code, a user-started original music snippet, animation and a clearly simulated RSVP. It does not create a published client website, render a final video, deliver real RSVPs or claim a live guest database. Those are defined in a future client delivery scope.

Run `npm install` after pulling these changes, then use the local and production commands below. No new environment variables are required. Vercel deployment and a future custom domain use the existing setup. Nothing has been published by this upgrade.

## Local setup

Requires Node.js 20.9 or newer (Node 24 recommended) and npm.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open **http://localhost:3000**. If port 3000 is occupied, use `npm run dev -- --port 3001` and set `SITE_URL=http://localhost:3001` in `.env.local`. Restart after changing environment variables.

For a local production preview:

```powershell
npm run build
npm start
```

## Edit content and photographs

### Stage Decoration & Design Catalogue

`/services/stage-decoration` now uses the supplied four-page PDF as its source. Edit **`src/content/decoration.ts`** for the ten numbered designs, exact descriptions, categories, image dimensions, PDF paths and style guide. The original embedded images are extracted into **`public/images/decoration/design-01.webp`** through **`design-10.webp`**, with no cropping, enlargement, generated replacements or page screenshots. These already optimized WebP files are served directly to avoid another lossy encoding pass, and off-screen cards load lazily. Some original images contain printed watermarks or interface labels; these are retained. All are labelled reference designs, not Nyra's completed events.

The original PDF is copied unchanged to **`public/catalogues/Nyra-Stage-Decoration-Catalogue.pdf`** and served directly by Next.js/Vercel. Both download links use its real filename; View PDF opens a secure new tab. Its SHA-256 is recorded in the content configuration and checked in tests. To reproduce the assets, install PyMuPDF and Pillow in your development environment and run `python scripts/extract-decoration-catalogue.py "path/to/the/original.pdf"`. The script verifies the approved PDF checksum before using the recorded image mapping. A revised PDF needs its mapping and content reviewed first.

Design selections are stored separately from package tiers in the existing browser draft as `decorationDesign`, including canonical number, name, category, local image, six customization preferences and additional requirements. Old version-1 drafts remain valid. Choosing a reference design never selects a pricing tier, assigns a price or changes the priced subtotal. It remains visibly pending a personalised quote, including when an independent decoration package is selected. The dashboard, enquiry attachment, WhatsApp message and proposal include the reference and preferences. Removing a design preserves package selections; skipping the decoration category clears its reference and package. Existing package prices and calculation factors are retained.

Styles are scoped in **`src/app/decoration.css`**. Preview with `npm run dev`, then open `http://localhost:3000/services/stage-decoration`. Browser checks cover all ten previews, zoom/close/focus behaviour, category numbering, desktop/tablet/mobile layouts, the original PDF download, saved customization, dashboard and enquiry handoff. The source-content audit compares descriptions, image dimensions and extracted imagery against the original PDF.

### Interactive catering menu catalogue

The catering service page includes **Explore Our Menu** between its introduction and package cards. The homepage catering card also links to the catalogue, and **Browse Our Menu** is available in the builder's catering step and above the dietary preferences once a package is selected. All catalogue links open a secure new tab, leaving the event plan and live estimate in the original tab.

Edit **`src/content/catering.ts`** to change the catalogue URL, section copy or cover path. The authentic cover is an optimized local copy of the official catalogue's first page, stored at **`public/images/catering-catalogue-cover.webp`**; replace it when the original cover changes. Attribution and source are recorded in `public/images/CREDITS.md`. Styling is scoped in `src/app/catering-menu.css`. No iframe, menu duplication, new package imagery or changes to pricing calculations are involved.

Preview with `npm run dev`, then visit `http://localhost:3000/services/food-catering`, the homepage service directory and `/curate-your-event` → **Catering preferences**.

### Design Your Event

The homepage feature follows the services section and links to **`/design-your-event`**. The footer also links to the lookbook. Its three image-led concept cards switch the selected photograph, description, named colour palette, décor/lighting/table-setting notes and enquiry link. Every concept photograph is labelled **Concept inspiration**.

Edit **`src/content/event-styles.ts`** for all concept names, copy, colours, styling notes, photo paths, crops, credits and source URLs, plus the homepage feature copy and photograph. Replace the two new photos in **`public/images/lookbook/`** or update their paths in that file. The heritage concept reuses `public/images/wedding.jpg`. Use approved, licensed photos and keep accurate alt text and attribution. See `public/images/CREDITS.md` for the stock sources. Feature-specific styles are in `src/app/lookbook.css`.

Keep each concept's `id` stable because enquiry URLs use it. Set `eventType` to an existing service ID. The “Enquire About This Style” link opens `/contact?concept=<id>&event=<service-id>`. The form visibly preselects the style, lets visitors change it or use **Remove style**, and includes the validated concept name in the email sent to Nyra. Opening `/contact` directly starts without a concept; selection is optional. Unknown or repeated concept URL parameters are ignored, and unrecognised IDs submitted to the API are rejected. This uses the existing server-side email configuration and does not simulate a send in an unconfigured preview.

Preview with `npm run dev`, then visit `http://localhost:3000/design-your-event`. No extra environment variables or hosting services are needed for the feature. The existing Vercel and custom-domain setup below applies, and the new route is included in the sitemap. The feature remains local until you choose to deploy.

The browser suite covers the homepage link, all three concept selections and enquiry handoffs, style changes/removal in submitted payloads, and the direct contact form on desktop and mobile. API tests verify that each concept reaches the outgoing email and that empty/invalid selections are handled correctly. Provider delivery is mocked in automated API tests; real email delivery still requires the configured credentials and a live inbox check.

| File | Content |
| --- | --- |
| `src/content/site.ts` | Exact brand name, story, contact details, service areas, team, testimonials and planning steps |
| `src/content/services.ts` | Draft service categories, descriptions, inclusions and additional services |
| `src/content/portfolio.ts` | Projects, sample labels, categories, gallery photos, briefs, scope and optional digital invite URLs |
| `src/content/faqs.ts` | Practical FAQ answers |
| `src/content/privacy.ts` | Draft privacy policy |
| `src/app/page.tsx` | Home page editorial copy and section arrangement |
| `src/app/globals.css` | Palette, typography, spacing, responsive styles and reduced motion |
| `public/images/` | Replaceable reference photography and `CREDITS.md` |
| `public/fonts/` | Local font assets and licences |

The current photos illustrate sample concepts; none is presented as completed client work. Replace image files with similarly named images, or update the paths and accurate alt text in content files. Use compressed photos around 1600–2200 px wide. Next.js generates responsive AVIF/WebP sizes on demand.

For real portfolio work, add approved photos, accurate event details and scope, then set `sample: false`. Set an optional `inviteUrl` to display a digital invitation demo link. Services are draft offerings: confirm them before setting `offeringsAreDraft` to false. Remove the preview service wording only after approval.

The supplied phone numbers, address, map and WhatsApp links are displayed. Unsupplied email, social profiles, team members, service areas and testimonials remain hidden. Do not add invented testimonials or contact numbers. Use an international number for phone and digits only for WhatsApp. Use a full HTTPS Instagram URL. The optional map accepts a Google Maps embed URL and loads only after the visitor chooses to view it.

The brand's decorative wordmark is accompanied by “Event Management Center”; its accessible name and all business references use “NYRA EVENT MANAGEMENT CENTER”.

## Enquiry delivery

The form uses `POST /api/enquiry` with server-side Zod validation. An undecided date and empty venue/guest count are supported. The server applies a 64 KiB body limit, origin checks, a honeypot, a two-second minimum completion time, a 24-hour form expiry and a limit of five attempts per ten minutes per hashed network identifier. Form contents and credentials are not logged. The browser retains entries after errors.

Set these **server-only** environment variables in `.env.local`:

```dotenv
RESEND_API_KEY=your_actual_resend_api_key
ENQUIRY_FROM=NYRA EVENT MANAGEMENT CENTER <enquiries@your-verified-domain>
ENQUIRY_TO=your_business_inbox
```

Create a Resend account, verify your sending domain and use an allowed sender. During provider sandbox testing, delivery may be restricted to your account's verified recipient. No credentials are exposed through `NEXT_PUBLIC_*` variables. The owner receives a plain-text enquiry with the visitor's email as Reply-To. Provider acceptance with a real response ID is required before the UI confirms submission; this means accepted for delivery, not a guarantee of inbox placement. Check the provider delivery logs and your spam folder during live testing. An idempotency key reduces duplicates when retrying an uncertain request.

When delivery is unconfigured, the contact page displays a preview notice and valid submissions return HTTP 503 with an explicit unsent message. It never shows a simulated success. Once configured, the notice disappears automatically. Restart the local server after configuration changes.

For public serverless deployments, configure both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for a shared rate limit. Without them, the basic limit is process-local and resets on restarts; separate Vercel instances do not share counters. Configured Redis failures reject submissions temporarily instead of bypassing protection. Deploy behind Vercel or another trusted proxy that sanitises forwarding headers. Add provider-level bot protection if public traffic warrants it.

Before launch, submit one real enquiry with permission, check the recipient inbox, reply to verify Reply-To, and check provider logs. Automated tests mock provider success/failure; they do not send real email. Do not use genuine personal data for automated testing.

## Checks

```powershell
npm run typecheck
npm test
npm run build
```

Browser tests use installed Google Chrome. Start `npm start` after building, then in another terminal:

```powershell
npm run test:e2e
```

Tests cover desktop and mobile viewports, all pages and project routes, image loading, overflow, filters, menu and Escape behaviour, keyboard skip navigation, FAQs, input validation, undecided dates, delivery-not-configured errors, 404s, metadata endpoints, and internal links/anchors. Screenshots are saved in `test-results/`. The browser tests assume email is unconfigured; use a local test environment without delivery credentials. If Chrome is unavailable, install it or change `channel: "chrome"` to `channel: "msedge"` in `playwright.config.ts`.

API and calculation tests cover server-recomputed event-plan quotes, invalid/stale plans, numeric bounds, unit pricing, included-option deduplication, Bespoke exclusions, budget recommendations, local preview origins, field validation, invalid dates, consent, request size, spam, cross-origin requests, rate limiting, provider rejection/timeouts, idempotency and success only after provider acceptance.

## GitHub and Vercel, when ready

1. Create a GitHub repository and commit the project, including `package-lock.json`. `.gitignore` excludes secrets, dependency folders, build outputs and test artifacts.
2. Import the repository into Vercel. Use the detected **Next.js** framework, `npm run build`, the repository root and the default output directory. Use Node.js 24.
3. Add `SITE_URL` with the actual HTTPS site origin and configure the delivery variables and shared rate limit in Vercel's production environment. Use separate preview credentials or leave delivery disabled on preview deployments.
4. Deploy, then test the real form, responsive layouts, canonical URLs and social image. Confirm the launch checklist below first.
5. Later, add your custom domain in Vercel → Project Settings → Domains. Follow the DNS records shown by Vercel, wait for verification and HTTPS, and update `SITE_URL` to the canonical custom domain. Redeploy after changing it.

`SITE_URL` controls canonical URLs, sitemap and metadata. Localhost defaults discourage indexing through robots.txt. Configure a real HTTPS origin for production. Vercel preview deployments should retain its preview deployment protection/noindex configuration. Do not deploy this as a static export: the form requires a Next.js server runtime.

## Business details needed before launch

- Confirm the eleven planning categories, the existing service overview, all package prices and the exact scope you can offer.
- Keep the supplied phone numbers, address and confirmed WhatsApp number current. Add email, social profiles or service areas only when verified.
- Approve brand story, team information and the draft FAQs; add only real testimonials with permission.
- Provide owned/approved event photos, accurate project details and any digital invitation demos, or retain clearly labelled concepts.
- Configure email delivery, sender domain, recipient inbox and distributed rate limiting; test real delivery.
- Confirm the business's legal/operator details, privacy contact, providers and retention period; finalise the draft privacy page.
- Supply the production URL and later the custom domain. No publishing is performed by this project setup.
