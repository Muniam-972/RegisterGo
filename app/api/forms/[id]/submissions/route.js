import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { responseData } = body;

    if (!responseData) {
      return NextResponse.json({ error: "Response data required" }, { status: 400 });
    }

    const result = await query(
      "INSERT INTO form_responses (form_id, response_data) VALUES ($1, $2) RETURNING id, form_id, response_data, submitted_at",
      [id, JSON.stringify(responseData)]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("Error submitting form:", error);
    return NextResponse.json({ error: "Failed to submit form" }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const result = await query(
      "SELECT id, form_id, response_data, submitted_at FROM form_responses WHERE form_id = $1 ORDER BY submitted_at DESC",
      [id]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Error fetching form responses:", error);
    return NextResponse.json({ error: "Failed to fetch form responses" }, { status: 500 });
  }
}
