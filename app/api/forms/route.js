import { NextResponse } from "next/server";
import initDB from "@/lib/db";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const db = await initDB();
    const result = await db.all(
      "SELECT id, title, description, fields, created_at, updated_at FROM forms WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    const formsWithParsedFields = result.map(form => ({
      ...form,
      fields: JSON.parse(form.fields)
    }));

    return NextResponse.json(formsWithParsedFields);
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

    const db = await initDB();
    const result = await db.run(
      "INSERT INTO forms (user_id, title, description, fields) VALUES (?, ?, ?, ?)",
      [userId, title, description, JSON.stringify(fields)]
    );

    const newForm = await db.get(
      "SELECT id, title, description, fields, created_at, updated_at FROM forms WHERE id = ?",
      [result.lastID]
    );

    newForm.fields = JSON.parse(newForm.fields);

    return NextResponse.json(newForm, { status: 201 });
  } catch (error) {
    console.error("Error creating form:", error);
    return NextResponse.json({ error: "Failed to create form" }, { status: 500 });
  }
}
