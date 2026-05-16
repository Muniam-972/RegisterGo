"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

interface FormField {
  id: string;
  label: string;
  type: "text" | "email" | "number" | "textarea" | "select" | "checkbox";
  required: boolean;
  options?: string[];
}

interface Form {
  id: number;
  title: string;
  description: string;
  fields: FormField[];
}

type FieldValue = string | string[];

const PAGE = "min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white px-6 py-10";
const INPUT = "w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors";

export default function FormSubmissionPage() {
  const router = useRouter();
  const { id: formId } = useParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<Record<string, FieldValue>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/forms/${formId}`)
      .then((r) => (r.ok ? r.json() : Promise.reject("Failed to load form")))
      .then(setForm)
      .catch((e) => setError(typeof e === "string" ? e : "Failed to load form"))
      .finally(() => setLoading(false));
  }, [formId]);

  const setField = (id: string, value: FieldValue) =>
    setData((d) => ({ ...d, [id]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/forms/${formId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responseData: data }),
      });
      alert(res.ok ? "Form submitted successfully!" : "Failed to submit form");
      if (res.ok) router.push("/");
    } catch {
      alert("Failed to submit form");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className={PAGE}>
        <div className="max-w-2xl mx-auto flex items-center justify-center h-64 text-slate-400">
          Loading form...
        </div>
      </div>
    );

  if (error || !form)
    return (
      <div className={PAGE}>
        <div className="max-w-2xl mx-auto bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-red-300">
          {error || "Form not found"}
        </div>
      </div>
    );

  const renderField = (field: FormField) => {
    const value = data[field.id] ?? "";
    const common = { required: field.required, className: INPUT };

    if (field.type === "textarea")
      return (
        <textarea
          {...common}
          value={value as string}
          onChange={(e) => setField(field.id, e.target.value)}
          className={`${INPUT} resize-none`}
          rows={4}
        />
      );

    if (field.type === "select")
      return (
        <select
          {...common}
          value={value as string}
          onChange={(e) => setField(field.id, e.target.value)}
        >
          <option value="">Select an option</option>
          {field.options?.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );

    if (field.type === "checkbox") {
      const selected = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-2">
          {field.options?.map((o) => (
            <label key={o} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(o)}
                onChange={(e) =>
                  setField(
                    field.id,
                    e.target.checked ? [...selected, o] : selected.filter((v) => v !== o)
                  )
                }
                className="w-4 h-4 rounded"
              />
              <span>{o}</span>
            </label>
          ))}
        </div>
      );
    }

    return (
      <input
        {...common}
        type={field.type}
        value={value as string}
        onChange={(e) => setField(field.id, e.target.value)}
      />
    );
  };

  return (
    <div className={PAGE}>
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => router.push("/")}
          className="mb-6 text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Home
        </button>

        <h1 className="text-4xl font-bold mb-2">{form.title}</h1>
        {form.description && <p className="text-slate-400 mb-8">{form.description}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {form.fields.map((field) => (
            <div key={field.id}>
              <label className="block text-sm font-medium mb-2">
                {field.label}
                {field.required && <span className="text-red-400 ml-1">*</span>}
              </label>
              {renderField(field)}
            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed rounded-lg transition-colors font-medium"
          >
            {submitting ? "Submitting..." : "Submit Form"}
          </button>
        </form>
      </div>
    </div>
  );
}
