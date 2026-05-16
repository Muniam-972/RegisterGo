/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { useAuth } from "../../contexts/AuthContext";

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
  created_at: string;
  updated_at: string;
}

export default function PreviousFormsPage() {
  return (
    <Suspense fallback={null}>
      <PreviousForms />
    </Suspense>
  );
}

function PreviousForms() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareForm, setShareForm] = useState<Form | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/");
      return;
    }

    const fetchForms = async () => {
      try {
        const response = await fetch(`/api/forms?userId=${user.id}`);
        if (response.ok) {
          const data = await response.json();
          setForms(data);
        } else {
          setError("Failed to load forms");
        }
      } catch (error) {
        console.error("Error fetching forms:", error);
        setError("Failed to load forms");
      } finally {
        setLoading(false);
      }
    };

    fetchForms();
  }, [user, authLoading, router]);

  // Auto-open share modal when redirected from create-form with ?new=<id>
  useEffect(() => {
    const newId = searchParams.get("new");
    if (!newId || forms.length === 0) return;
    const target = forms.find((f) => String(f.id) === newId);
    if (target) setShareForm(target);
  }, [forms, searchParams]);

  const getFormUrl = (formId: number) =>
    typeof window !== "undefined"
      ? `${window.location.origin}/forms/${formId}`
      : `/forms/${formId}`;

  // Generate QR code locally whenever the share modal opens for a form
  useEffect(() => {
    if (!shareForm) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(getFormUrl(shareForm.id), {
      width: 520,
      margin: 2,
      errorCorrectionLevel: "M",
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [shareForm]);

  const copyLink = async (formId: number) => {
    try {
      await navigator.clipboard.writeText(getFormUrl(formId));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("Failed to copy link");
    }
  };

  const downloadQr = async (form: Form) => {
    try {
      const dataUrl = await QRCode.toDataURL(getFormUrl(form.id), {
        width: 1024,
        margin: 2,
        errorCorrectionLevel: "M",
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${form.title.replace(/[^a-z0-9]+/gi, "_")}_qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      alert("Failed to download QR code");
    }
  };

  const deleteForm = async (formId: number) => {
    if (!confirm("Are you sure you want to delete this form?")) return;

    try {
      const response = await fetch(`/api/forms/${formId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setForms(forms.filter((f) => f.id !== formId));
      } else {
        alert("Failed to delete form");
      }
    } catch (error) {
      console.error("Error deleting form:", error);
      alert("Failed to delete form");
    }
  };

  const viewResponses = (formId: number) => {
    router.push(`/forms/${formId}/responses`);
  };

  const viewForm = (formId: number) => {
    window.open(`/forms/${formId}`, '_blank');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white px-6 py-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-slate-400">Loading forms...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white px-6 py-10">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => router.push("/dashboard")}
          className="mb-6 text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-4xl font-bold mb-2">Your Forms</h1>
        <p className="text-slate-400 mb-8">
          Manage and view all your registration forms
        </p>

        {error && (
          <div className="mb-6 bg-red-500/20 border border-red-500/30 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        {forms.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center backdrop-blur-md">
            <div className="text-6xl mb-4">📄</div>
            <h2 className="text-2xl font-semibold mb-2">No Forms Yet</h2>
            <p className="text-slate-400 mb-6">
              You have not created any registration forms yet.
            </p>
            <button
              onClick={() => router.push("/create-form")}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors font-medium"
            >
              Create Your First Form
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((form) => (
              <div
                key={form.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md hover:border-blue-400/30 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{form.title}</h3>
                    {form.description && (
                      <p className="text-slate-400 text-sm">{form.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
                  <span>📝 {form.fields.length} fields</span>
                  <span>📅 {formatDate(form.created_at)}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => viewForm(form.id)}
                    className="px-4 py-2 bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg transition-colors text-sm font-medium"
                  >
                    View Form
                  </button>
                  <button
                    onClick={() => setShareForm(form)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors text-sm font-medium"
                  >
                    Share / QR
                  </button>
                  <button
                    onClick={() => viewResponses(form.id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors text-sm font-medium"
                  >
                    View Responses
                  </button>
                  <button
                    onClick={() => deleteForm(form.id)}
                    className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {shareForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShareForm(null)}
          >
            <div
              className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-semibold">Share form</h3>
                  <p className="text-slate-400 text-sm mt-1">{shareForm.title}</p>
                </div>
                <button
                  onClick={() => setShareForm(null)}
                  className="text-slate-400 hover:text-white text-2xl leading-none"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="flex justify-center mb-4 bg-white rounded-xl p-3 min-h-[260px] items-center">
                {qrDataUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${shareForm.title}`}
                    width={260}
                    height={260}
                  />
                ) : (
                  <span className="text-slate-500 text-sm">Generating QR…</span>
                )}
              </div>

              <label className="block text-xs uppercase tracking-wide text-slate-400 mb-2">
                Public link
              </label>
              <div className="flex gap-2 mb-4">
                <input
                  readOnly
                  value={getFormUrl(shareForm.id)}
                  className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm"
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  onClick={() => copyLink(shareForm.id)}
                  className="px-3 py-2 bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg text-sm"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                Anyone with this link can submit a response — no login required.
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => downloadQr(shareForm)}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors text-sm font-medium"
                >
                  Download QR
                </button>
                <button
                  onClick={() => window.open(getFormUrl(shareForm.id), "_blank")}
                  className="flex-1 px-4 py-2 bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg transition-colors text-sm font-medium"
                >
                  Open form
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
