import { NextResponse } from "next/server";
import initDB from "@/lib/db";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { responseData } = body;

    if (!responseData) {
      return NextResponse.json({ error: "Response data required" }, { status: 400 });
    }

    const db = await initDB();
    const result = await db.run(
      "INSERT INTO form_responses (form_id, response_data) VALUES (?, ?)",
      [id, JSON.stringify(responseData)]
    );

    const newResponse = await db.get(
      "SELECT id, form_id, response_data, submitted_at FROM form_responses WHERE id = ?",
      [result.lastID]
    );

    newResponse.response_data = JSON.parse(newResponse.response_data);

    return NextResponse.json(newResponse, { status: 201 });
  } catch (error) {
    console.error("Error submitting form:", error);
    return NextResponse.json({ error: "Failed to submit form" }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const db = await initDB();
    const responses = await db.all(
      "SELECT id, form_id, response_data, submitted_at FROM form_responses WHERE form_id = ? ORDER BY submitted_at DESC",
      [id]
    );

    const responsesWithParsedData = responses.map(response => ({
      ...response,
      response_data: JSON.parse(response.response_data)
    }));

    return NextResponse.json(responsesWithParsedData);
  } catch (error) {
    console.error("Error fetching form responses:", error);
    return NextResponse.json({ error: "Failed to fetch form responses" }, { status: 500 });
  }
}
