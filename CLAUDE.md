# OSA-CHC — notes for Claude

Website of the Old Students' Association (OSA) of Chavakachcheri Hindu College. The audience is
alumni, mostly on phones, and the whole UI is in Tamil. Talk to me in English.

## Stack

- Vite + React 19 + react-router 7, plain JavaScript (no TypeScript), plain CSS. No backend, no tests.
- Routes are in `src/App.jsx`. Content lives in `src/data/*.js`; there is no admin panel.
- Styles: `src/styles/tokens.css` (design tokens), `layout.css`, `components.css`, `membership.css`.
- Icons: `react-icons` (`fi` set).
- Forms: the contact form uses EmailJS; the membership form (`/join`, `/join?type=teacher`) posts to a
  Google Apps Script web app that writes to a Google Sheet (`apps-script/membership/`).

## Checking a change

- Run `npm run lint` and `npm run build` before calling anything done. The build is what catches
  broken image paths, and both run in CI on every PR to `main`.
- For anything visible, open it in the preview (`osa-website` in `.claude/launch.json`, port 5173) and
  check at 375px wide as well as desktop. A page must never scroll sideways on a phone; wide things
  (tables, grids) either scroll inside their own panel or turn into stacked cards.
- Tell me plainly which pages and widths you actually looked at and which you did not.

## Git and deployment

- Do not commit or push unless I ask. I usually review and commit myself.
- Work happens on `development` or a feature branch, never directly on `main`. Pull the latest `main`
  into the branch before starting, so the PR does not need an "Update branch" merge later.
- Pushing any branch other than `main` opens a PR to `main` automatically, with `Danujan06` as
  reviewer (`.github/workflows/auto-pr.yml`). `build-check.yml` runs lint + build on that PR.
- Hosting is Cloudflare Pages (repo `CHC-OSA/OSA-CHC`). `main` is Production; every other branch gets
  a Preview deployment. `vercel.json` is a leftover; `public/_redirects` is what serves the SPA routes.
- `VITE_*` variables are read at build time. Cloudflare keeps separate values for Production and
  Preview, and a changed value needs a redeploy. Locally they live in `.env.local`; restart the dev
  server after editing it. Never print the values from `.env.local`.

## Tamil wording

- Write formal, literary Tamil. Do not translate English phrases word for word; write what a formal
  Tamil notice would say.
- Prefer கட்டுமானம் over நிர்மாணம்.
- When I paste Tamil text for an event or development, use it as given. Fix only obvious typos, and
  tell me what you changed.
- Dates are free text; follow the format of the neighbouring entries in the same file.
- Keep strings short enough to fit on a phone. If a label does not fit, shorten the wording rather
  than letting it overflow.
- Flag wording you are unsure of, so the committee can read it before it is published.

## Writing style for Tamil text

The site uses one register throughout: formal Sri Lankan Tamil. Keep new entries consistent with it.

**Fixed terms**

| Concept | Use | Avoid |
|---|---|---|
| School name | சாவகச்சேரி இந்துக் கல்லூரி | இந்துக்கல்லூரி |
| Association | பழைய மாணவர் ஆசிரியர் சங்கம் | பழைய மாணவர் சங்கம், OSA, OSTA |
| Membership / fee | உறுப்புரிமை / உறுப்புரிமைக் கட்டணம் | அங்கத்துவம், சந்தா |
| Founded / founder | நிறுவப்பட்டது / நிறுவுநர் | ஸ்தாபிக்கப்பட்டது, ஸ்தாபகர் |
| Expanded | விரிவாக்கப்பட்ட | விஸ்தரிக்கப்பட்ட |
| Timeline | காலவரிசை | காலவரைவு |
| Recent | அண்மைய | சமீபத்திய |
| Official | உத்தியோகபூர்வ | அதிகாரப்பூர்வ |
| Building / computer | கட்டடம் / கணினி | கட்டிடம் / கணனி |
| Handover | கையளிப்பு | ஒப்படைப்பு |
| Exam year groups | க.பொ.த (சா/த) 1997, க.பொ.த (உ/த) 2000 அணி | O/L, A/L |
| Currency | ரூபா 250,000 | ரூ., LKR, `/-`, 2,50,000 |
| Photo / gallery | புகைப்படம் / படத்தொகுப்பு | போட்டோ |

**Rules**

- Instructions and buttons end in `-வும்` (உள்ளிடவும், அனுப்பவும்), or use a noun label (உறுப்பினர் பதிவு).
- First person is எமது / எம்மை, not எங்கள் / எங்களை.
- Passive verbs use `-ப்பட்டது`; plural subjects take `-ப்பட்டன`.
- Join list items with `-உம் … -உம்` or `ஆகிய`, not `மற்றும்`.
- Write about donors and guests in the third person. Leave out "இன்று", "கடந்த" and other wording that only made sense on the day.
- Names: `திரு. ந. சர்வேஸ்வரன்` — a space after `திரு.` and after each initial.
- Dates: Tamil month names, year first — `2026 ஐப்பசி 03`. (தை = January, மாசி = February, பங்குனி = March, சித்திரை = April, வைகாசி = May, ஆனி = June, ஆடி = July, ஆவணி = August, புரட்டாதி = September, ஐப்பசி = October, கார்த்திகை = November, மார்கழி = December.)
- Keep Latin script for proper names only (e.g. WhatsApp, SK Construction).

## Card text lengths

Event and development cards sit side by side and stretch to the tallest card in the row, so the text
shown on a card has fixed limits. Follow them whenever you add or edit an entry in
`src/data/events.js` or `src/data/developments.js`.

| Field | Limit |
|---|---|
| `title` (events, developments) | at most 45 characters |
| `body` (events), `summary` (developments) | 90–110 characters |
| timeline `label` (developments) | at most 40 characters |

- Characters are Unicode code points (`[...text].length`), counting spaces and punctuation.
- Write `long` first. Then write the card text (`body` / `summary`) from it, never the other way round.
- The card text is one complete sentence that is detailed, short and catchy: who did what for whom,
  plus the single most telling detail (the amount, the number, or the donor). It must not be the
  opening of `long` cut short.
- Full name lists, dates, venues and thanks belong in `long`, not on the card.
- A development's `long` is optional; without it the detail page shows `summary`. Add `long`
  whenever the summary had to drop facts.
- Do not solve an over-long text by raising a limit or relying on the CSS line clamp. The clamp in
  `src/styles/components.css` is only a safety net.
- `npm run lint` runs `scripts/check-content.mjs`, which fails on any field outside these limits.
  If a limit changes, change it in that script, here and in `CONTENT_GUIDE.md` together.

---

## Adding events, developments and gallery albums

Follow `CONTENT_GUIDE.md`. On top of that:

- I often drop photos into a folder with capitals, spaces or a typo in the name
  (e.g. `src/assets/Gallery/Sangamam 2026`). Move them to a lowercase, hyphenated folder named after
  the entry's `id`, and number the files. Capital letters work on this Windows PC and break on the
  live site. Watch for hidden double extensions such as `cover.jpg.jpg`.
- Import photos; never write a `/src/assets/...` path as a string.
- Decide Event vs Development by the guide: a one-off happening is an Event; a project with a status
  and timeline is a Development.
- Cards crop photos with `object-fit: cover`. Look at each cover in the preview, and if heads or
  faces are cut off, set `imagePosition` on the entry (e.g. `"center top"`). For a poster-shaped
  gallery cover use `coverFit: "contain"`.
- Keep photos around 300 KB, 1 MB at most; they stay in the repo forever.

## Styling

- Use the tokens in `src/styles/tokens.css`. The palette is the college crest: royal blue
  (`--color-accent`) and yellow (`--color-accent-2`). Do not introduce new colours or fonts.
- Fonts are Archivo for Latin and numerals, Noto Sans Tamil for Tamil.
- The nav is a floating rounded pill fixed to the top; pages clear it with `--nav-offset`. The active
  link is blue with yellow text. "உறுப்பினர் பதிவு" (Join) is the promoted button.
- Text blocks should use the available width, not sit in a narrow column on a wide screen.
- Keep it looking like a real school association's site: real photos, restrained styling. No
  gradient heroes, glow, decorative blobs, sparkle icons or scroll animations.

## Membership form

- The rules are checked twice: in `src/pages/MembershipForm.jsx` and again in
  `apps-script/membership/Code.gs`. Change both together.
- I have to redeploy the script by hand in the Apps Script editor after any change to `Code.gs`
  (Deploy → Manage deployments → New version; the URL stays the same). Remind me, and remind me to
  deploy the script before the website.
- Rules agreed so far:
  - NIC: old format (9 digits + V/X) or new format (12 digits).
  - Phone: `0765463456`, `765463456` or `+94 765463456` only; WhatsApp number preferred.
  - Grades 6 to 13 only. Admission number is optional and at most 5 digits.
  - Only lifetime membership, Rs. 1000.
  - Teachers give their period of service instead of occupation and admission/grade details.
  - Example values in the fields (sample names, numbers, emails) were removed on purpose; do not
    add them back. Hints such as "(இருப்பின் மட்டும்)" on optional fields stay.
  - One application per NIC, whatever name is typed, across both tabs. The old and new formats of the same
    NIC count as one. One receipt per NIC and per reference number (`apps-script/receipts/Code.gs`).
  - Admission number, years and grades are saved in the sheet as numbers; NIC and phone stay text.
- The sheet holds NIC numbers and addresses. Never put real applicant data in code, logs or commits.

## Work in progress (as of 2026-10-11)

- `three_story_building_implementation`: the new-building pages (`/building`, `src/data/building.js`),
  not merged to `main` yet. It adds Hugeicons (`@hugeicons/react`) and the fund figures in it are
  placeholders.
- `donation-implementation`: an exploration of online donations; nothing is live.
