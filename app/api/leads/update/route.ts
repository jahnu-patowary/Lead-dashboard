import { NextRequest, NextResponse } from "next/server";
import { updateLeadField, isSheetsConfigured } from "@/lib/sheets";

export async function POST(req: NextRequest) {
  if (!isSheetsConfigured()) {
    return NextResponse.json({ error: "Google Sheets is not configured." }, { status: 503 });
  }

  let body: { rowNumber?: number; column?: string; value?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { rowNumber, column, value } = body;
  if (!rowNumber || !column || value === undefined) {
    return NextResponse.json(
      { error: "Request must include rowNumber, column, and value." },
      { status: 400 }
    );
  }

  try {
    await updateLeadField(rowNumber, column, value);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update lead." },
      { status: 500 }
    );
  }
}
