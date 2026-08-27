# Lead Dashboard

Next.js app that reads leads from a Google Sheet, shows a pipeline dashboard,
and lets you update a lead's status inline (writes back to the sheet).
The whole app is behind a Basic Auth login (`middleware.ts`).

## 1. Open in VS Code

Unzip the project, then in VS Code: **File → Open Folder** → select `lead-dashboard`.
Open a terminal in VS Code (`` Ctrl+` ``) for all the commands below.

## 2. Install dependencies

```bash
npm install
```

## 3. Set up the Google Sheet connection

1. In [Google Cloud Console](https://console.cloud.google.com/), create (or reuse) a project.
2. Enable the **Google Sheets API** for that project.
3. Create a **Service Account** (IAM & Admin → Service Accounts), then create a JSON key for it and download it.
4. Open your Google Sheet and **Share** it with the service account's email (found in the JSON file as `client_email`) — give it **Editor** access, since the dashboard writes status updates back.
5. Copy the Sheet ID from its URL: `https://docs.google.com/spreadsheets/d/THIS_PART/edit`

Your sheet's **first row must be headers** (e.g. `Name, Phone, Email, Source, Status, Assigned To, Date, Notes`).
The dashboard auto-detects `Status`, `Source`, and `Date`-like columns by name — rename yours to match, or these fall back gracefully (charts for a missing column just won't render).

For the `Status` column, use these values so the pipeline/colors work: `New`, `Contacted`, `Qualified`, `Converted`, `Lost`.

## 4. Configure environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

Fill in `.env.local` with:
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` — from the JSON key (`client_email`)
- `GOOGLE_PRIVATE_KEY` — from the JSON key (`private_key`), pasted as-is including the `\n` sequences, wrapped in quotes
- `GOOGLE_SHEET_ID` — from step 3
- `DASHBOARD_USER` / `DASHBOARD_PASS` — the login for the dashboard (this is what you'll hand to your client)

## 5. Run it locally

```bash
npm run dev
```

Visit `http://localhost:3000` — your browser will prompt for the Basic Auth username/password you set above.

## 6. Deploy

The simplest path is [Vercel](https://vercel.com):

```bash
npm i -g vercel
vercel
```

Add the same environment variables (`GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`, `DASHBOARD_USER`, `DASHBOARD_PASS`) in the Vercel project's **Settings → Environment Variables**, then redeploy.

## Notes on the write-back

Status changes made in the dashboard write directly into the matched cell in your Google Sheet — there's no separate database. This keeps things simple for a single client, but it means:
- Don't have two people editing the same lead's status at the exact same moment (last write wins).
- If the client also edits the sheet by hand, the dashboard will show it on next refresh.
