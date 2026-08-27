import { NextResponse } from "next/server";
import { fetchLeads, isSheetsConfigured } from "@/lib/sheets";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSheetsConfigured()) {
    return NextResponse.json(
      {
        error:
          "Google Sheets is not configured. Set GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const leads = await fetchLeads();
    return NextResponse.json({ leads });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch leads." },
      { status: 500 }
    );
  }
}
