# Hyrkode Jobs

## Public listings

The Jobs page only renders data received from an approved Indeed integration. The API excludes sample rows in every environment, including admin and individual job lookups. When live results are unavailable the page offers a direct Indeed India search with the entered title and location. It does not use manually entered titles, descriptions or salaries as fallback results.

There are two optional integration paths.

- For the [Indeed publisher plugin](https://docs.indeed.com/indeed-plus/publisher-js-plugin), confirm partner and market eligibility with Indeed and set `NEXT_PUBLIC_INDEED_PARTNER_APP_ID` and `NEXT_PUBLIC_INDEED_PLACEMENT_ID` in `apps/web/.env.local`. Restart or rebuild the web app. The approved HTTPS site can display Indeed's own results after a search. Plain HTTP uses external search.
- To populate the native cards and company preparation links, use an authorized feed adapter if available. Set `INDEED_FEED_URL` in the API environment to its trusted HTTPS endpoint and optionally `INDEED_FEED_TOKEN` for Bearer authentication. Restart the API. The adapter must return current jobs as a JSON array of Hyrkode `ListingInput` objects with `status` set to `ACTIVE`, a direct `indeedUrl`, Hyrkode `companyId` and an additional ISO timestamp `postedAt`. This is a project-specific contract. No adapter or partner access is included. Keep credentials out of the browser. Only use authorized data and remove closed jobs from the adapter's response.

Native cards need a corresponding active link in Jobs Management for the same published company. The API uses the local ID for saves, moderation and company navigation. It takes the vacancy text, dates and pay from the feed. Missing, malformed or unavailable feeds return an empty list. The Jobs page checks for updates every minute while visible.

## Historical screens

| Page | Desktop | Phone |
| --- | --- | --- |
| [Jobs](http://localhost:3000/jobs) | [Search and details](jobs-desktop.png) | [List](jobs-mobile.png) · [Filters](jobs-filters.png) · [Details](jobs-details.png) |
| [Jobs Management](http://localhost:3000/admin/jobs) | [Dashboard](admin-desktop.png) | [Dashboard](admin-mobile.png) · [Menu](admin-menu.png) · [Create job](admin-create.png) |

The screenshots show earlier local development samples at 1672 × 941 and 390 × 844. Company names and compensation in these examples do not imply real vacancies. Indeed appears as an employer in one internal sample. No third-party listing data was imported.

## Local setup

The existing project uses Next.js App Router, NestJS, Prisma and PostgreSQL. Keep PostgreSQL and Redis running. The original web server was running on port 3000 while the API, PostgreSQL and Redis were offline. The health check at [API readiness](http://localhost:4000/api/v1/health) reports both dependencies.

Use the existing root environment file. The Nest service reads it automatically. The Prisma CLI needs DATABASE_URL in its environment. From the repository root, with that variable set to your development database, run the following commands.

```sh
pnpm --filter @hyrkode/shared build
pnpm db:generate
pnpm db:migrate
```

The migration `0012_indeed_links` adds a unique nullable listing URL, makes new jobs active by default and preserves the visibility of older records.

The migration `0011_jobs` is additive. It creates a job status enum, listings, bookmarks, applications and reports. Each user and listing pair is unique for each interaction. Existing career roles are independent. Companies referenced by listings must be preserved. Unpublishing a company hides its jobs.

The legacy preview seed is unnecessary. Existing sample records remain in the database and are excluded from API results.

Run `pnpm dev:api` and `pnpm dev:web` in separate terminals. No new secrets or dependencies are needed. Keep `ADMIN_AUTH_ENABLED=true` outside local development. In development with the existing password-free admin setting, the updated API startup binds to 127.0.0.1. Restart any pre-existing API process to use that startup setting.

## Using the screens

- When native results are available, open Jobs in the main navigation. Search by title, skill, company, location or work mode. Filter selections and the selected job are stored in the URL. Guests can bookmark on the current device. Signed-in users have separate database bookmarks.
- Use the Company and Preparation tabs to open existing learning pages. The Similar Jobs tab matches skills and location. Share copies a link to the listing.
- Open Admin → Jobs → Create Job. Paste a direct Indeed job URL, or explicitly select internal applications for an internal role. Active allows a matching live listing to appear. Internal roles stay in management. Expired removes the job from search. Use the eye icon to preview, then open Applications & reports. Row actions and bulk changes require confirmation. CSV export includes selected rows or all matching rows if none are selected.
- For internal roles only, signed-in applicants confirm before sharing their Hyrkode username and email with administrators. This records an internal application. No email is sent to a company.
- Apply on Indeed opens the individual job in a new tab for guests and signed-in users. The candidate completes the application on Indeed. No candidate details go to the admin team.
- Use **Import Indeed jobs** for a CSV or JSON array of up to 100 listings. Download the template in the dialog, fill in the company name or slug, title, Indeed URL, location, job type, work mode, experience range, skills and description. Salary range and responsibilities are optional. Use | between skills in CSV. Check the preview before importing.
- Links use HTTPS on in.indeed.com, www.indeed.com or indeed.com with a 16-digit hexadecimal jk on /viewjob or vjk on /jobs. The importer drops tracking parameters and skips duplicate job keys. Check that the vacancy is still active and you have permission to publish its details. The importer validates the URL format. It does not fetch or synchronize vacancies.

## API and access

All routes use the existing `/api/v1` prefix.

| Method and path | Access | Purpose |
| --- | --- | --- |
| GET /jobs/indeed | Public | Feed-backed listings for the Jobs page |
| GET /jobs and /jobs/:id | Public | Legacy active non-sample records and individual details |
| GET /jobs/me | Signed in | Own saved, applied and reported job IDs |
| PUT /jobs/:id/save | Signed in | Change saved state with a boolean saved field |
| POST /jobs/:id/apply | Signed in | Submit to internal listings only, once with explicit consent set to true |
| POST /jobs/:id/report | Signed in | Send a 5–500 character reason |
| GET /admin/jobs and /admin/jobs/:id | Admin | Listing summaries, counts and individual details |
| GET /admin/jobs/companies | Admin | Published company choices |
| POST /admin/jobs and PUT /admin/jobs/:id | Admin | Create or edit a listing using ListingInputSchema |
| POST /admin/jobs/import/indeed | Admin | Publish validated Indeed links and skip duplicates |
| PATCH /admin/jobs/status | Admin | Set status for 1–100 selected IDs in a transaction |
| GET /admin/jobs/:id/review | Admin | Review applications and reports |

Administrator access uses the existing AdminAccessGuard with an additional ADMIN or SUPER_ADMIN check. The local development bypass only accepts loopback requests for the Jobs module. Creation, edits, moderation and applicant review use the existing audit table.

## Verification and limits

- Run `pnpm typecheck`, `pnpm lint` and `pnpm test`. Run production builds in a separate working copy to preserve the active dev server.
- Run `node --env-file=.env apps/api/test/jobs.integration.mjs` against the local development API with its existing development bypass. This test creates and removes its own temporary account and listing, retaining audit entries. It verifies moderation, visibility, authentication, consent, duplicate prevention, saving, reporting and review.
- Local Chromium checks covered desktop, tablet, mobile, theme switching, navigation, filters, history, tabs, guest bookmarks, preview and edit forms, bulk confirmation, pagination, provider notice and CSV download. No external application was made.
- Native filters and pagination run in the browser. Applicant information loads separately for administrators.
- To roll back the feature, restore the previous app and navigation code, retain the new tables and regenerate Prisma from the restored schema. Back up any new job and applicant records before considering schema removal.
