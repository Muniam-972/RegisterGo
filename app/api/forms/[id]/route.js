import { NextResponse } from "next/server";
import initDB from "@/lib/db";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const db = await initDB();
    const form = await db.get(
      "SELECT id, title, description, fields, created_at, updated_at FROM forms WHERE id = ?",
      [id]
    );

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    form.fields = JSON.parse(form.fields);

    return NextResponse.json(form);
  } catch (error) {
    console.error("Error fetching form:", error);
    return NextResponse.json({ error: "Failed to fetch form" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const db = await initDB();
    const result = await db.run(
      "DELETE FROM forms WHERE id = ?",
      [id]
    );

    if (result.changes === 0) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Form deleted successfully" });
  } catch (error) {
    console.error("Error deleting form:", error);
    return NextResponse.json({ error: "Failed to delete form" }, { status: 500 });
  }
}
