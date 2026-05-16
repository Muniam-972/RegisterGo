"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";

interface FormField {
  id: string;
  label: string;
  type: "text" | "email" | "number" | "textarea" | "select" | "checkbox";
  required: boolean;
  options?: string[];
}

export default function CreateForm() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [newField, setNewField] = useState<FormField>({
    id: "",
    label: "",
    type: "text",
    required: false,
    options: [],
  });
  const [optionInput, setOptionInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return null;
  }

  const addField = () => {
    if (!newField.label) return;
    
    const field: FormField = {
      ...newField,
      id: Date.now().toString(),
    };
    
    setFields([...fields, field]);
    setNewField({
      id: "",
      label: "",
      type: "text",
      required: false,
      options: [],
    });
    setOptionInput("");
  };

  const addOption = () => {
    if (!optionInput.trim()) return;
    setNewField({
      ...newField,
      options: [...(newField.options || []), optionInput],
    });
    setOptionInput("");
  };

  const removeOption = (index: number) => {
    setNewField({
      ...newField,
      options: newField.options?.filter((_, i) => i !== index),
    });
  };

  const removeField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || fields.length === 0) return;

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/forms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user?.id,
          title,
          description,
          fields,
        }),
      });

      if (response.ok) {
        const created = await response.json();
        router.push(`/previous-forms?new=${created.id}`);
      } else {
        alert("Failed to create form");
      }
    } catch (error) {
      console.error("Error creating form:", error);
      alert("Failed to create form");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push("/dashboard")}
          className="mb-6 text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-4xl font-bold mb-2">Create New Form</h1>
        <p className="text-slate-400 mb-8">
          Build a custom registration form with your desired fields
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Form Details */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
            <h2 className="text-xl font-semibold mb-4">Form Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Form Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors"
                  placeholder="Enter form title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors resize-none"
                  rows={3}
                  placeholder="Enter form description (optional)"
                />
              </div>
            </div>
          </div>

          {/* Add Field */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
            <h2 className="text-xl font-semibold mb-4">Add Field</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Field Label *</label>
                <input
                  type="text"
                  value={newField.label}
                  onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors"
                  placeholder="e.g., Full Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Field Type</label>
                <select
                  value={newField.type}
                  onChange={(e) => setNewField({ ...newField, type: e.target.value as FormField["type"] })}
                  className="w-full bg-white/10  border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors"
                >
                  <option value="text" className="text-black font-medium">Text</option>
                  <option value="email" className="text-black font-medium">Email</option>
                  <option value="number" className="text-black font-medium">Number</option>
                  <option value="textarea" className="text-black font-medium">Text Area</option>
                  <option value="select" className="text-black font-medium">Dropdown</option>
                  <option value="checkbox" className="text-black font-medium">Checkbox</option>
                </select>
              </div>

              {(newField.type === "select" || newField.type === "checkbox") && (
                <div>
                  <label className="block text-sm font-medium mb-2">Options</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={optionInput}
                      onChange={(e) => setOptionInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addOption())}
                      className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-400 transition-colors"
                      placeholder="Add an option"
                    />
                    <button
                      type="button"
                      onClick={addOption}
                      className="px-4 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  {newField.options && newField.options.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {newField.options.map((option, index) => (
                        <span
                          key={index}
                          className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {option}
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="hover:text-red-400"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="required"
                  checked={newField.required}
                  onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <label htmlFor="required" className="text-sm font-medium">
                  Required field
                </label>
              </div>

              <button
                type="button"
                onClick={addField}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg transition-colors"
              >
                + Add Field to Form
              </button>
            </div>
          </div>

          {/* Form Fields Preview */}
          {fields.length > 0 && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
              <h2 className="text-xl font-semibold mb-4">Form Fields ({fields.length})</h2>
              <div className="space-y-3">
                {fields.map((field) => (
                  <div
                    key={field.id}
                    className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-4"
                  >
                    <div>
                      <span className="font-medium">{field.label}</span>
                      <span className="text-slate-400 text-sm ml-2">
                        ({field.type}){field.required && " *"}
                      </span>
                      {field.options && field.options.length > 0 && (
                        <span className="text-slate-400 text-sm ml-2">
                          [{field.options.join(", ")}]
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeField(field.id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="flex-1 px-6 py-3 bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title || fields.length === 0 || isSubmitting}
              className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed rounded-lg transition-colors font-medium"
            >
              {isSubmitting ? "Creating..." : "Create Form"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}