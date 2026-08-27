import { google } from "googleapis";

export interface SheetData {
  headers: string[];
  rows: string[][];
}

export interface Lead {
  /** 1-based row number in the actual sheet (header row = 1), used to write updates back. */
  rowNumber: number;
  fields: Record<string, string>;
}

function getCredentials() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY;
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!email || !key || !sheetId) return null;
  return { email, key: key.replace(/\\n/g, "\n"), sheetId };
}

export function isSheetsConfigured() {
  return getCredentials() !== null;
}

/**
 * Full read/write scope is required (not just .readonly) because the
 * dashboard writes status changes back to the sheet.
 */
function getAuth(creds: { email: string; key: string }) {
  return new google.auth.JWT({
    email: creds.email,
    key: creds.key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

async function resolveTabName(
  sheets: ReturnType<typeof google.sheets>,
  spreadsheetId: string
): Promise<string> {
  const tabName = process.env.GOOGLE_SHEET_TAB;
  if (tabName) return tabName;

  // Falls back to the first tab in the workbook when unset since sheet
  // titles can be renamed at any time.
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const firstTitle = meta.data.sheets?.[0]?.properties?.title;
  if (!firstTitle) throw new Error("Could not find any tab in the spreadsheet.");
  return firstTitle;
}

export async function fetchLeadSheet(): Promise<SheetData> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error(
      "Google Sheets is not configured. Set GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID."
    );
  }

  const auth = getAuth(creds);
  const sheets = google.sheets({ version: "v4", auth });
  const tabName = await resolveTabName(sheets, creds.sheetId);

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: creds.sheetId,
    range: `'${tabName}'`,
  });

  const values = res.data.values ?? [];
  const [headers = [], ...rows] = values;

  const normalizedRows = rows.map((row) =>
    headers.map((_, i) => (row[i] !== undefined ? String(row[i]) : ""))
  );

  return { headers: headers.map((h) => String(h)), rows: normalizedRows };
}

/** Same data as fetchLeadSheet, reshaped into {rowNumber, fields} for the UI/API layer. */
export async function fetchLeads(): Promise<Lead[]> {
  const { headers, rows } = await fetchLeadSheet();
  return rows.map((row, i) => {
    const fields: Record<string, string> = {};
    headers.forEach((h, idx) => {
      fields[h] = row[idx] ?? "";
    });
    // +2: sheet rows are 1-indexed and row 1 is the header.
    return { rowNumber: i + 2, fields };
  });
}

/**
 * Writes a new value into a single cell identified by (rowNumber, columnName).
 * columnName is matched case-insensitively against the header row.
 */
export async function updateLeadField(
  rowNumber: number,
  columnName: string,
  value: string
): Promise<void> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error(
      "Google Sheets is not configured. Set GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID."
    );
  }

  const auth = getAuth(creds);
  const sheets = google.sheets({ version: "v4", auth });
  const tabName = await resolveTabName(sheets, creds.sheetId);

  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId: creds.sheetId,
    range: `'${tabName}'!1:1`,
  });
  const headers = (headerRes.data.values?.[0] ?? []).map((h) => String(h));
  const colIndex = headers.findIndex(
    (h) => h.trim().toLowerCase() === columnName.trim().toLowerCase()
  );

  if (colIndex === -1) {
    throw new Error(`Column "${columnName}" not found in sheet headers: ${headers.join(", ")}`);
  }

  const colLetter = columnIndexToLetter(colIndex);
  const range = `'${tabName}'!${colLetter}${rowNumber}`;

  await sheets.spreadsheets.values.update({
    spreadsheetId: creds.sheetId,
    range,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [[value]] },
  });
}

function columnIndexToLetter(index: number): string {
  let letter = "";
  let n = index;
  while (n >= 0) {
    letter = String.fromCharCode((n % 26) + 65) + letter;
    n = Math.floor(n / 26) - 1;
  }
  return letter;
}
