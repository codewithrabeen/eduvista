"use client";

import { useState, type FormEvent } from "react";

type AdmissionFormProps = {
  language: "en" | "ne";
};

type FormFields = {
  studentName: string;
  studentNameNe: string;
  parentName: string;
  email: string;
  phone: string;
  grade: string;
  message: string;
};

const initialForm: FormFields = {
  studentName: "",
  studentNameNe: "",
  parentName: "",
  email: "",
  phone: "",
  grade: "",
  message: "",
};

export default function AdmissionForm({
  language,
}: AdmissionFormProps) {
  const isNepali = language === "ne";

  const [form, setForm] = useState<FormFields>(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const labels = {
    studentName: isNepali ? "विद्यार्थीको नाम" : "Student's Full Name",
    studentNameNe: isNepali
      ? "विद्यार्थीको नाम (नेपालीमा)"
      : "Student Name (Nepali)",
    parentName: isNepali ? "अभिभावकको नाम" : "Parent / Guardian Name",
    email: isNepali ? "इमेल ठेगाना" : "Email Address",
    phone: isNepali ? "फोन नम्बर" : "Phone Number",
    grade: isNepali ? "भर्ना हुन चाहेको कक्षा" : "Applying for Grade",
    message: isNepali
      ? "थप जानकारी (वैकल्पिक)"
      : "Additional Message (Optional)",
    submit: isNepali ? "भर्ना आवेदन पठाउनुहोस्" : "Submit Admission Enquiry",
    submitting: isNepali ? "पठाउँदै..." : "Submitting...",
    required: isNepali ? "अनिवार्य" : "Required",
    success: isNepali
      ? "तपाईंको भर्ना आवेदन सफलतापूर्वक पठाइएको छ। हामी चाँडै सम्पर्क गर्नेछौँ।"
      : "Your admission enquiry has been submitted successfully. We will contact you soon.",
    genericError: isNepali
      ? "आवेदन पठाउन सकिएन। कृपया फेरि प्रयास गर्नुहोस्।"
      : "Unable to submit your enquiry. Please try again.",
  };

  function updateField(field: keyof FormFields, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/public/admissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || labels.genericError);
      }

      setSuccess(labels.success);
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : labels.genericError
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10";

  const labelClass = "text-sm font-semibold text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="studentName" className={labelClass}>
            {labels.studentName} *
          </label>
          <input
            id="studentName"
            type="text"
            required
            maxLength={100}
            value={form.studentName}
            onChange={(e) => updateField("studentName", e.target.value)}
            placeholder={isNepali ? "विद्यार्थीको पूरा नाम" : "Enter student name"}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="studentNameNe" className={labelClass}>
            {labels.studentNameNe}
          </label>
          <input
            id="studentNameNe"
            type="text"
            maxLength={100}
            value={form.studentNameNe}
            onChange={(e) => updateField("studentNameNe", e.target.value)}
            placeholder={isNepali ? "नेपालीमा नाम" : "Enter name in Nepali"}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="parentName" className={labelClass}>
            {labels.parentName} *
          </label>
          <input
            id="parentName"
            type="text"
            required
            maxLength={100}
            value={form.parentName}
            onChange={(e) => updateField("parentName", e.target.value)}
            placeholder={isNepali ? "अभिभावकको पूरा नाम" : "Enter parent name"}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            {labels.email} *
          </label>
          <input
            id="email"
            type="email"
            required
            maxLength={254}
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="example@email.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            {labels.phone} *
          </label>
          <input
            id="phone"
            type="tel"
            required
            maxLength={30}
            value={form.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder={isNepali ? "फोन नम्बर लेख्नुहोस्" : "Enter phone number"}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="grade" className={labelClass}>
            {labels.grade} *
          </label>
          <select
            id="grade"
            required
            value={form.grade}
            onChange={(e) => updateField("grade", e.target.value)}
            className={inputClass}
          >
            <option value="">
              {isNepali ? "कक्षा छान्नुहोस्" : "Select a grade"}
            </option>
            {[
              "Nursery",
              "LKG",
              "UKG",
              "Grade 1",
              "Grade 2",
              "Grade 3",
              "Grade 4",
              "Grade 5",
              "Grade 6",
              "Grade 7",
              "Grade 8",
              "Grade 9",
              "Grade 10",
              "Grade 11",
              "Grade 12",
            ].map((grade) => (
              <option key={grade} value={grade}>
                {isNepali
                  ? grade.replace("Grade ", "कक्षा ")
                  : grade}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>
          {labels.message}
        </label>
        <textarea
          id="message"
          rows={4}
          maxLength={2000}
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder={
            isNepali
              ? "थप जानकारी यहाँ लेख्नुहोस्..."
              : "Write any additional information here..."
          }
          className={`${inputClass} resize-y`}
        />
      </div>

      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {loading ? labels.submitting : labels.submit}
        {!loading && <span aria-hidden="true">→</span>}
      </button>

      <p className="text-xs text-slate-500">
        {isNepali
          ? "* चिन्ह लगाइएका विवरणहरू अनिवार्य छन्।"
          : "* Fields marked with an asterisk are required."}
      </p>
    </form>
  );
}