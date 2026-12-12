# The Deenway School — website & portal

The new platform for **www.thedeenwayschool.com**: public website in English, Urdu and Arabic, online admissions registration, and the foundation for the Parent Portal connected to Eldermin.

- Plan: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md)
- Eldermin integration spec (for the Eldermin team): [`docs/ELDERMIN-INTEGRATION-SPEC.md`](docs/ELDERMIN-INTEGRATION-SPEC.md)
- The old WordPress site files are kept on the `wordpress-backup` branch.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy

Railway deploys automatically from `main`: it runs `npm install`, `npm run build`, then `npm start` (listens on `$PORT`).

## Where things live

| What | Where |
|---|---|
| Page text in each language | `content/en.ts`, `content/ur.ts`, `content/ar.ts` (same structure in each) |
| Campuses, phones, fees, downloads | `lib/site.ts` |
| Pages | `app/[locale]/…` |
| Photos (WebP, 800 and 1600 px) | `public/images/` |
| PDFs (handbook, assessment outlines) | `public/docs/` |
| SPD 2026 event page | `public/spd-2026/` |

To change wording, edit the three `content/*.ts` files. To add a campus, add it to `lib/site.ts` and its name to `campusNames` in each content file.

## Admin panel (reels)

`/admin` lets school staff manage the reels shown on the home page and in the reel gallery.

It needs two Railway variables on the **thedeenway** service:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Reference to the Railway **PostgreSQL** service's `DATABASE_URL` |
| `ADMIN_PASSWORD` | A strong password (10+ characters) for staff |
| `SESSION_SECRET` *(optional)* | Any long random text; adds extra protection to admin sessions |
| `UPLOAD_DIR` | `/data/uploads` — needs a Railway **volume** mounted at `/data` (for uploaded reel videos) |

The `reels` table is created automatically on first use.

**Uploaded videos vs links.** Uploaded MP4s autoplay muted on every device. Facebook, YouTube and TikTok links autoplay muted through their embeds. Instagram does not allow autoplay on other websites, so Instagram reels play when tapped — upload the video instead for autoplay. Share links (`facebook.com/share/…`, `instagram.com/share/…`, `fb.watch`, `vm.tiktok.com`) are followed automatically to the real reel address.

## Parent Portal (`/portal`)

The portal runs in **demo mode** on a sample family until Eldermin's integration API exists.

- Screens: `app/[locale]/portal/` (overview, attendance, homework, results, fees, notices with the SPD consent form). Text: `content/portal.ts`.
- Data comes only through the `ElderminApi` interface in `lib/eldermin/types.ts`. Today `lib/eldermin/index.ts` returns the sample data in `mock.ts`; the real client plugs in there.
- Not built yet: real parent sign-in (mobile number + one-time code, needs an SMS/WhatsApp provider), online payment, and saving consent forms.
- Set `SESSION_SECRET` in Railway before real family data is connected.

## Online admissions

- Parents apply at `/admissions/apply` (four steps, optional documents) and track progress at `/admissions/status` with their application number and mobile number.
- Staff manage applications at `/admin/admissions`: search and filter, open an application, set its status and assessment time, write a message for the parent and an internal note, open uploaded documents, and download a CSV.
- Needs `DATABASE_URL`. Without it the apply page falls back to the WhatsApp registration form. Document upload also needs `UPLOAD_DIR` (documents are stored privately and served only to signed-in staff).
- Not built yet: online fee payment, automatic SMS/WhatsApp/email notifications, and sending accepted applications to Eldermin.

## Leadership and faculty profiles

Shown at `/about/leadership` and `/about/faculty`, managed at `/admin/people` (add, edit, reorder, delete; photo upload or a photo from the old website in `public/staff-photos/`). Needs `DATABASE_URL`; photo upload also needs `UPLOAD_DIR`. The founder always appears first on the leadership page.

## Testimonials

A home-page section fed from `/admin/testimonials` (quote, name, who they are, campus, show/hide, order). It is hidden until at least one testimonial is shown. Needs `DATABASE_URL`.

## News and events

Posts are managed at `/admin/news` (news or event, title, date, summary, full text, time, place, campus, link, photo, show/hide) and shown at `/news`, `/news/<id>` and in a home-page section (three posts, upcoming events first; hidden when there are none). Until the first post, `/news` shows the built-in sample items from the content files. Needs `DATABASE_URL`; photo upload needs `UPLOAD_DIR`.

## Photo gallery

`/gallery` (albums, full-screen viewer) and a home-page mosaic, managed at `/admin/gallery`: upload up to 30 photos at once (resized to WebP with `sharp`), set album and caption, choose which appear on the home page, reorder, delete. While the gallery is empty the site shows the 17 built-in school photos; staff can import those into the gallery with one button. Needs `DATABASE_URL` and `UPLOAD_DIR`.

## Downloads

`/downloads` (grouped by category), a home-page list, and the lists on the Admissions and Parents pages are all fed from `/admin/downloads`: upload PDF/DOCX/XLSX/PPTX (25 MB), set title, category and description, show/hide, reorder, delete, with a download count per document. Files are stored privately and served through `/dl/<id>`. While nothing has been added, the four PDFs in `public/docs/` are shown; staff can import those with one button. Needs `DATABASE_URL` and `UPLOAD_DIR`.

## Academic calendar

`/academic-calendar` (grouped by month, filter by type, "add to my calendar" file at `/api/calendar.ics`) and a home-page "Key dates" section, managed at `/admin/calendar` (title, type, date or date range, campus, note). Events posted under News & events appear on the calendar automatically. Shows entries from 1 August of the current academic year onward. Needs `DATABASE_URL`.

## Careers

`/careers` lists open positions (published, deadline not passed), each with a page and application form at `/careers/<id>`; a general application form is always available. Applications (with an optional PDF/DOCX CV, stored privately) arrive in `/admin/careers`, where staff post positions, review applicants, set a status and note, open CVs and delete applications. Needs `DATABASE_URL`; CV upload needs `UPLOAD_DIR`.

## Contact form and messages

The Contact page has a form (name, mobile, optional email, topic, campus, message) that saves to the database; staff read and manage messages at `/admin/messages` (filter by status/topic/campus, reply by WhatsApp/phone/email links, status, internal note, delete). The form is shown only when `DATABASE_URL` is set. Includes validation, a honeypot and a rate limit.

## FAQs

- **Public:** `/faq` (search box, questions grouped by category, FAQPage structured data for Google), a short section on the home page, and the admissions questions on the Admissions page.
- **Admin:** `/admin/faqs` — add, edit, hide, reorder and delete questions; choose a category (Admissions, Academics, Fees, School life & parents, General) and tick "Also show on the home page" (up to five appear there).
- Until staff add their first question, the site shows the five built-in admissions questions (translated). "Copy the built-in questions into my list" imports them (in English) for editing. Once the list has entries, visitors in every language see exactly what staff typed.
- Code: `lib/faqs.ts` (table `faqs`), `lib/faqShared.ts`, `components/Faq.tsx`, `app/api/faqs`.

## Alumni

- **Public:** `/alumni` — published alumni profiles (name, year, campus, what they do now, story, optional photo) and a "Join the alumni network" form. The home page shows up to six featured alumni; the section stays hidden until one is featured.
- **Admin:** `/admin/alumni` — add, edit, publish, hide, feature, reorder and delete profiles; upload a photo; WhatsApp/call/email buttons for each person.
- Website registrations arrive as "Waiting for review" and are never shown until staff publish them. Someone who did not tick the permission box cannot be published. Phone and email are never sent to the public pages.
- Code: `lib/alumni.ts` (table `alumni`), `lib/alumniShared.ts`, `components/Alumni.tsx`, `app/api/alumni`, `app/admin/alumni/save`.

## Achievements

- **Public:** `/achievements` — results, awards and milestones, newest first, with category filters (Academic, Qur'an & Hifz, Sports, Competitions & co-curricular, School milestones). The home page shows up to six featured achievements; the section stays hidden until one is featured.
- **Admin:** `/admin/achievements` — add, edit, hide, feature and delete; title, category, date, who achieved it, campus, details and an optional photo.
- Code: `lib/achievements.ts` (table `achievements`), `lib/achievementsShared.ts`, `components/Achievements.tsx`, `app/api/achievements`, `app/admin/achievements/save`.

## Student life

- **Public:** `/student-life` — activities, clubs, sports, events and traditions grouped by category (Faith & Tarbiyah, Learning beyond the classroom, Sports & fitness, Clubs & co-curricular, Events & trips, Service & community). The home page "School life" section shows up to six activities ticked for the home page.
- **Admin:** `/admin/student-life` — add, edit, hide, reorder and delete; upload a photo or pick one of the website's own photos.
- Until staff add their first activity, the site shows the four built-in activities (translated). "Copy the built-in activities into my list" imports them (in English) for editing.
- Code: `lib/life.ts` (table `life_items`), `lib/lifeShared.ts`, `components/Life.tsx`, `app/api/student-life`, `app/admin/student-life/save`.

## Facilities

- **Public:** `/facilities` — campus facilities as photo cards, with a campus filter when some facilities belong to one campus only. The About page shows the first four with a link to the full page.
- **Admin:** `/admin/facilities` — add, edit, hide, reorder and delete; mark a facility as "all campuses" or one campus; upload a photo or pick one of the website's own photos.
- Until staff add their first facility, the site shows the four built-in facilities (translated). "Copy the built-in facilities into my list" imports them (in English) for editing.
- Code: `lib/facilities.ts` (table `facilities`), `lib/facilitiesShared.ts`, `components/Facilities.tsx`, `app/admin/facilities/save`.

## Site settings

- **Admin:** `/admin/settings` — urgent notice bar (text, link, gold/red, take-down date), home-page event banner (built-in SPD 2026, custom, or off), fee structure, school email and office hours, and each campus's address, phone numbers, WhatsApp number and map search. Each box saves on its own and has "Go back to the built-in value".
- **Hero slides:** `/admin/settings/slides` — add, edit, switch off, reorder and delete home-page slides; uploaded photo or one of the website's photos; optional "stop showing after" date. If no staff slide is live, the built-in slides show.
- Anything not edited keeps the value in `lib/site.ts` / `content/*.ts`. The built-in Students Performance Day banner and slide stop showing after 19 December 2026.
- Public pages under `app/[locale]` are rendered per request (`dynamic = "force-dynamic"` in the layout) so changes show at once; settings are cached in memory for 30 seconds.
- Code: `lib/settings.ts` (table `settings`, key → JSON), `lib/settingsShared.ts`, `lib/slides.ts` (table `hero_slides`), `app/admin/settings/actions.ts`.

## Campus visits

- **Public:** `/visit` — families choose a campus, a day and a time slot and leave their contact details. The request is saved as "New"; the page says the visit is not confirmed until the campus contacts them. "Book a visit" buttons on the Campuses and Facilities pages and in the Admissions menu.
- **Admin:** `/admin/visits` — upcoming and past requests, filter by status and campus, WhatsApp (with a ready confirmation message), call and email buttons, change status / day / time, internal note, delete.
- **Visit settings** (same page): pause booking, days of the week, time slots, which campuses take visits, dates with no visits, and a note above the form. Stored in the `settings` table under `visits`.
- Rules checked on the server: tomorrow to 60 days ahead, an allowed weekday, not a closed date, a listed slot and campus. Honeypot, 5 requests per hour per address, and a repeat of the same phone + campus + day is not stored twice.
- Code: `lib/visits.ts` (table `visits`), `lib/visitsShared.ts`, `components/VisitForm.tsx`, `app/api/visits`, `app/admin/visits`.

## Staff logins and alerts

- **Sign-in:** `/admin` takes an email and password. Leaving the email empty signs in with the master password (`ADMIN_PASSWORD` in Railway), which acts as an owner.
- **Staff accounts:** `/admin/staff` (owners only) — create accounts with a temporary password, change role, switch an account off, reset a password, delete. New and reset accounts must choose their own password at first sign-in.
- **Roles:** Owner (everything), Manager (everything except staff), Admissions office (admissions, visits, messages, careers, alumni), Content editor (website content only). Every admin page, upload route and server action checks the area it belongs to (`isAdmin("enquiries" | "content" | "settings" | "staff")`).
- **Sessions:** HMAC-signed cookie naming the account; each request re-checks the account, so switching an account off, changing its role or changing its password ends its sessions at once. Passwords are stored as salted scrypt hashes. Eight failed tries per address or per email lock sign-in for 15 minutes.
- **Master password:** owners can switch it off once they have personal accounts. Changing `ADMIN_PASSWORD` in Railway switches it back on (the way back in if everyone is locked out).
- **My account:** `/admin/account` — change password, choose email alerts and campus, send a test email, sign out everywhere.
- **Alerts:** numbers on the Admissions, Visits, Messages, Careers and Alumni tabs and on `/admin/home`. Email alerts go out through Brevo when `BREVO_API_KEY` and `ALERT_FROM_EMAIL` (a sender verified in Brevo) are set in Railway. Emails carry a name, campus and link only.
- Code: `lib/auth.ts`, `lib/staff.ts` (table `staff`), `lib/staffShared.ts`, `lib/alerts.ts`, `lib/inbox.ts`, `app/admin/staff`, `app/admin/account`, `app/admin/home`.

## Google reviews

- **Public:** a "What families say on Google" section on the home page (overall rating, review count, up to five recent reviews per campus, links to read and write reviews on Google) and a rating badge on each campus on the Campuses page.
- **Admin:** `/admin/settings` → Google reviews — switch on/off, show or hide the home section, and enter each campus's Google Place ID. The page asks Google about each saved ID and shows the listing it found, or the error.
- **Setup:** enable "Places API (New)" in Google Cloud, create an API key, and add it in Railway as `GOOGLE_PLACES_API_KEY`. Google bills this API per request; results are kept in memory for an hour (failures for five minutes), so each campus costs roughly one request per language per hour while the site is being visited.
- Reviews are shown as Google returns them, unedited and unfiltered. Nothing from Google is stored in the database.
- Code: `lib/google.ts`, `lib/googleShared.ts`, `components/GoogleReviews.tsx`, `app/api/google-reviews`.

## WhatsApp chat button

- **Public:** a floating green button on every public page (not the admin panel). With several campuses it opens a small chooser; with one it opens the chat directly. Links go to `wa.me/<campus number>` with a message already typed.
- **Admin:** `/admin/settings` → WhatsApp chat button — on/off, which campuses, the greeting and the pre-typed message. The numbers are each campus's WhatsApp number from the campus boxes on the same page.
- On by default for all three campuses with built-in, translated wording. Stored in the `settings` table under `whatsapp`.
- Code: `components/WhatsAppButton.tsx`, `lib/whatsappShared.ts`, `liveWhatsApp()` in `lib/settings.ts`.

## Google Maps

- **Public:** an embedded Google map under each campus on the Campuses page, and one map with campus tabs on the Contact page.
- **Admin:** `/admin/settings` → Google Maps — on/off, which pages, and an optional pasted Google "Embed a map" code per campus, with a live preview. Only genuine `https://www.google.com/maps/embed?pb=…` addresses are accepted.
- With nothing pasted, each map is a Google Maps search for the campus (its map search or address from Settings). No API key is needed. On by default.
- Code: `lib/mapsShared.ts`, `components/CampusMap.tsx`, `liveMaps()` in `lib/settings.ts`.

## Google Analytics

- **Admin:** `/admin/settings` → Google Analytics — the GA4 Measurement ID (`G-…`), an on/off switch, and "Ask visitors first" (a cookie notice; the tag loads only after Accept, and the answer is remembered in the browser).
- **Public:** the Google tag loads on public pages only, never in the admin panel. Off until an ID is saved and switched on.
- **Events sent:** `generate_lead` with `form` = `admission`, `campus_visit`, `contact`, `alumni` or `job_application` when a form is sent successfully, and `whatsapp_click` with the campus. No names or contact details are sent.
- Code: `components/Analytics.tsx`, `lib/analyticsShared.ts` (`track()`), `liveAnalytics()` in `lib/settings.ts`.

## Search titles and descriptions

`lib/seo.ts` holds the search title and description for each public page in English, Urdu and Arabic. Edit a line there to change what Google shows. A page that is not listed keeps the title it sets itself. `lib/page.ts` adds the canonical address, language alternates (with `x-default` pointing to English) and the share card to every page, and `app/sitemap.ts` lists published news posts and open jobs along with the fixed pages.

## Campus, Tahfiz, fees and AKU-EB pages

Six pages built for families searching on Google: `/campuses/fatima`, `/campuses/ansari`, `/campuses/faisalabad`, `/tahfiz`, `/fees` and `/academics/aku-eb`. Their built-in text, in English, Urdu and Arabic, is in `lib/landingShared.ts` and comes from the Parents' Handbook and the rest of the site.

Staff manage them under **Admin → Pages**: hide a page, replace its opening paragraph, or add up to four sections of their own (for example timings or entry requirements). A hidden page sends visitors to the section it grew out of, and leaves the sitemap. Fee amounts and campus addresses still come from **Admin → Settings**.

## Parent guides

Articles for families at `/guides` and `/guides/<web-address>`. Each guide has a publishing date and appears on the website, and in the sitemap, on that day (Karachi time), so several can be written at once and come out a fortnight apart.

Staff manage them under **Admin → Guides**: add, edit, reschedule, hide or delete. The form suggests the next free fortnight as the date. In the text, a blank line starts a new paragraph, `## ` starts a heading and `- ` starts a bullet point.

The first six guides are in `content/guides.ts`. They are copied into the database once, the first time the guides table is used; after that the database is the only copy that matters, and a guide staff delete stays deleted.

## Page caching

Public pages are built once and then served from the cache, instead of being rebuilt from the database for every visitor.

- **Saving anything in the admin panel clears the cache at once**, so changes still show straight away. Every admin action ends with `revalidatePath("/", "layout")`; a new action must do the same or its change can take up to five minutes to appear.
- **Otherwise a page is rebuilt at most every five minutes** (`revalidate = 300` in `app/[locale]/layout.tsx`). This is how dated content changes by itself: a notice that ends, an event that passes, a guide whose day arrives.
- **Nothing is built during deployment**, because the database may not be reachable then. Each page is built on its first visit after a deploy.
- **Still built per visit:** the faculty, academic calendar, gallery and visit pages (they read a filter from the address), the admission status page, the parent portal, the sitemap and the whole admin panel.
