# Membership form → Google Sheet

The `/join` page posts each application to a Google Apps Script web app ([Code.gs](Code.gs)).
The script checks the answers again and appends a row to a Google Sheet.
There's no server to host and no public Google Form page that anyone can report.

The page has one form for two kinds of applicant, and each gets its own tab in the sheet:

| Applicant | Link | Sheet tab |
| --- | --- | --- |
| Old student | `/join` | `Applications` |
| Teacher | `/join?type=teacher` | `Teacher Applications` |

Teachers aren't asked for an occupation or the admission/grade details; they give their period of service instead.

Do this with the association's Google account (e.g. chcostasecretary@gmail.com), not a personal one.
That way the responses stay with the association.

## One-time setup

1. **Create the sheet.** In Google Drive, create a new Google Sheet, e.g. `OSA Membership Applications`.
2. **Add the script.** In the sheet, open **Extensions → Apps Script**. Replace the contents of `Code.gs` with [Code.gs](Code.gs) from this folder.
   To get an email for each new application, set `NOTIFY_EMAIL` at the top. Then save.
3. **Authorize.** Pick `setup` in the function dropdown and click **Run**. Google will ask for permissions.
   Click **Advanced → Go to … (unsafe)**; the warning appears because it's your own unverified script.
   When `setup` finishes, the sheet has an `Applications` tab and a `Teacher Applications` tab, each with a header row.
   A tab that already has rows is left as it is, so if its columns changed, delete the old tab first so the new columns are created.
4. **Deploy.** Click **Deploy → New deployment**, choose the gear icon, then **Web app**. Use these settings:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**

   Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
5. **Connect the website.** Set the URL as `VITE_MEMBERSHIP_SCRIPT_URL`:
   - locally, in `.env` (or `.env.development.local`, which only `npm run dev` reads)
   - on Cloudflare Pages, under **Workers & Pages → (project) → Settings → Variables and Secrets → Add**.
     Choose type **Text**, since the URL ends up in the public JS bundle anyway. Add it for **Production**, and for **Preview** too if you test on preview deployments.

   Then redeploy the site (**Deployments → … → Retry deployment**, or push a commit). Vite reads env vars at build time.

## Changing the script later

After you edit `Code.gs`, go to **Deploy → Manage deployments**, click the pencil, set *Version* to **New version**, and click **Deploy**.
The URL stays the same. **Deploy → New deployment** creates a *different* URL, and then you'd have to update the variable in Cloudflare too.

When a change adds questions or an applicant type, deploy the script **before** the website. The new script still
accepts submissions from the old site, but the old script rejects answers it doesn't know about
(e.g. a teacher application, which has no occupation).

## Duplicates

Each NIC number can apply once, whatever name is typed and in whichever tab. The old and new formats of the same NIC
(`853400937V` and `198534000937`) count as one. The script compares with the rows in this spreadsheet only, so leave the
rows here even after copying them to another sheet. To let someone apply again, delete their row.

## Numbers and text

The admission number, years and grades are saved as numbers. Leading zeros in an admission number are therefore dropped.
NIC and phone numbers stay text, so their zeros are kept. Rows saved by earlier versions of the script still hold text.

## If submissions fail

Open the script (**Extensions → Apps Script**) and click **Executions** in the left sidebar. Each submission is a `doPost` row;
click a row to see what it logged.

- **Completed, with a warning** such as `invalid_fields: phone`: the script refused the answers. Usually the deployed
  script is older than the website, so deploy a new version (see above).
- **Completed, with the warning `duplicate: nic`**: one of the tabs already has an application with that NIC number,
  so the applicant was told it was received and no second row was added. See [Duplicates](#duplicates).
- **Completed, with an error**: something went wrong on Google's side. The website retries once by itself.
- **A notification email didn't arrive** but the row is in the sheet: Google limits how many emails a script can send
  per day (100 for a free Gmail account). The application is still saved; the log says the email was skipped.
- **Failed `doGet` rows** are someone opening the script's URL in a browser. They're harmless.

If **Extensions → Apps Script** says the file can't be opened, the browser is signed in to several Google accounts.
Use a private window signed in with only the account that owns the script.

## Privacy

The sheet holds NIC numbers and addresses.
Share it only with committee members, using normal Drive sharing. Never use "Anyone with the link".
