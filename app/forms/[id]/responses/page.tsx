"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import * as XLSX from "xlsx";
import { useAuth } from "../../../../contexts/AuthContext";

interface FormField {
  id: string;
  label: string;
  type: string;
  required: boolean;
  options?: string[];
}

interface Form {
  id: number;
  title: string;
  description: string;
  fields: FormField[];
}

interface Response {
  id: number;
  form_id: number;
  response_data: Record<string, string | string[]>;
  submitted_at: string;
}

const PAGE = "min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white px-6 py-10";

const formatDate = (s: string) =>
  new Date(s).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function FormResponsesPage() {
  const router = useRouter();
  const { id: formId } = useParams<{ id: string }>();
  const { user, isLoading: authLoading } = useAuth();
  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<Response[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/");
      return;
    }
    Promise.all([
      fetch(`/api/forms/${formId}`),
      fetch(`/api/forms/${formId}/submissions`),
    ])
      .then(async ([fRes, rRes]) => {
        if (!fRes.ok || !rRes.ok) throw new Error();
        setForm(await fRes.json());
        setResponses(await rRes.json());
      })
      .catch(() => setError("Failed to load data"))
      .finally(() => setLoading(false));
  }, [formId, user, authLoading, router]);

  if (loading)
    return (
      <div className={PAGE}>
        <div className="max-w-6xl mx-auto flex items-center justify-center h-64 text-slate-400">
          Loading responses...
        </div>
      </div>
    );

  if (error || !form)
    return (
      <div className={PAGE}>
        <div className="max-w-6xl mx-auto bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-red-300">
          {error || "Form not found"}
        </div>
      </div>
    );

  const safeFileName = (s: string) =>
    s.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "responses";

  // Build a flat rows-of-objects table from responses keyed by field label
  const buildRows = () =>
    responses.map((r) => {
      const row: Record<string, string> = {
        "Response ID": String(r.id),
        "Submitted At": formatDate(r.submitted_at),
      };
      form!.fields.forEach((field) => {
        const v = r.response_data[field.id];
        row[field.label] = Array.isArray(v) ? v.join(", ") : v != null ? String(v) : "";
      });
      return row;
    });

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    if (!form || responses.length === 0) return;
    const rows = buildRows();
    const headers = Object.keys(rows[0]);
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [
      headers.map(escape).join(","),
      ...rows.map((row) => headers.map((h) => escape(row[h] ?? "")).join(",")),
    ].join("\r\n");
    // Prepend BOM so Excel correctly detects UTF-8
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    downloadBlob(blob, `${safeFileName(form.title)}_responses.csv`);
  };

  const exportXlsx = () => {
    if (!form || responses.length === 0) return;
    const rows = buildRows();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Responses");
    XLSX.writeFile(workbook, `${safeFileName(form.title)}_responses.xlsx`);
  };

  const renderValue = (value: string | string[] | undefined) => {
    if (value === undefined || value === null || value === "")
      return <span className="text-slate-500 italic">Not answered</span>;
    if (Array.isArray(value))
      return (
        <div className="flex flex-wrap gap-2">
          {value.map((v, i) => (
            <span key={i} className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
              {v}
            </span>
          ))}
        </div>
      );
    return <span>{String(value)}</span>;
  };

  return (
    <div className={PAGE}>
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => router.push("/previous-forms")}
          className="mb-6 text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Forms
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">{form.title}</h1>
            <p className="text-slate-400">{responses.length} response(s)</p>
          </div>
          {responses.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={exportCsv}
                className="px-4 py-2 bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg transition-colors text-sm font-medium"
                title="Download as CSV (works with Excel and Google Sheets)"
              >
                Export CSV
              </button>
              <button
                onClick={exportXlsx}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors text-sm font-medium"
                title="Download as Excel .xlsx"
              >
                Export Excel
              </button>
            </div>
          )}
        </div>

        {responses.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center backdrop-blur-md">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-2xl font-semibold mb-2">No Responses Yet</h2>
            <p className="text-slate-400">Share your form link to start collecting responses.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {responses.map((r) => (
              <div key={r.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Response #{r.id}</h3>
                  <span className="text-slate-400 text-sm">{formatDate(r.submitted_at)}</span>
                </div>
                <div className="space-y-4">
                  {form.fields.map((field) => (
                    <div key={field.id}>
                      <label className="block text-sm font-medium text-slate-400 mb-1">
                        {field.label}
                      </label>
                      <div className="bg-white/10 rounded-lg px-4 py-3">
                        {renderValue(r.response_data[field.id])}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
