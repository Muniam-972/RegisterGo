import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const result = await query(
      "SELECT id, title, description, fields, created_at, updated_at FROM forms WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );

    // pg returns JSONB columns as already-parsed JS objects
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Error fetching forms:", error);
    return NextResponse.json({ error: "Failed to fetch forms" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, title, description, fields } = body;

    if (!userId || !title || !fields) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await query(
      "INSERT INTO forms (user_id, title, description, fields) VALUES ($1, $2, $3, $4) RETURNING id, title, description, fields, created_at, updated_at",
      [userId, title, description, JSON.stringify(fields)]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("Error creating form:", error);
    return NextResponse.json({ error: "Failed to create form" }, { status: 500 });
  }
}
