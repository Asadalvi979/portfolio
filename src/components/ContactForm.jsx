"use client";

import { useState } from "react";
import { MdSensors } from "react-icons/md";
import { FiMail } from "react-icons/fi";
import {
  UniverseInput,
  UniverseTextarea,
  UniverseButton,
} from "@/components/universe";

/**
 * Signal form — The Signal (contact).
 *
 * BACKEND CONTRACT (unchanged — src/app/api/contact/route.js):
 * - POST /api/contact with a JSON body { name, email, subject, message }.
 * - Server requires all four fields as non-empty strings, length caps
 *   (name 100 / email 200 / subject 200 / message 5000), email matching
 *   /^[^\s@]+@[^\s@]+\.[^\s@]+$/, and rate-limits by IP (3 sends / 10 min,
 *   429 when exceeded). Sends via Resend; success is res.ok with
 *   { success: true }; failures carry { error } with 400 / 429 / 500.
 * - Success is shown ONLY after res.ok. On failure the form data is kept
 *   so the visitor can retry, and the backend's error message is shown.
 *
 * Client validation mirrors the server rules (same caps, same email
 * pattern) and reports inline per field through UniverseInput's error
 * slot. The form carries noValidate so the browser's native bubbles never
 * pre-empt the inline errors.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX = { name: 100, email: 200, subject: 200, message: 5000 };
const EMPTY_FORM = { name: "", email: "", subject: "", message: "" };

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) errors.name = "Please share your name.";
  else if (name.length > MAX.name)
    errors.name = `Keep your name under ${MAX.name} characters.`;

  if (!email) errors.email = "Please share an email address.";
  else if (!EMAIL_RE.test(email))
    errors.email = "That email address does not look right.";
  else if (email.length > MAX.email)
    errors.email = `Keep your email under ${MAX.email} characters.`;

  if (!subject) errors.subject = "Please add a subject.";
  else if (subject.length > MAX.subject)
    errors.subject = `Keep the subject under ${MAX.subject} characters.`;

  if (!message) errors.message = "Please write a message.";
  else if (message.length > MAX.message)
    errors.message = `Keep the message under ${MAX.message} characters.`;

  return errors;
}

export default function ContactForm() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) =>
      prev[name] ? { ...prev, [name]: undefined } : prev
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fieldErrors = validate(formData);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        let detail = "";
        try {
          const data = await res.json();
          if (data && typeof data.error === "string") detail = data.error;
        } catch {
          // Non-JSON failure — fall through to the generic message.
        }
        throw new Error(detail || "Failed to send");
      }

      // Only the backend's confirmation counts as sent.
      setStatus("success");
      setFormData(EMPTY_FORM);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err?.message && err.message !== "Failed to send"
          ? err.message
          : "The signal did not go through. Your message is still here — please try again."
      );
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-4 py-6">
        <span className="font-label text-label-md text-universe-primary">
          Signal Received
        </span>
        <h2 className="font-headline text-headline-lg text-universe-on-surface">
          Signal transmitted.
        </h2>
        <p className="font-body text-body-md text-universe-on-surface-variant">
          Thank you for reaching out.
        </p>
        <UniverseButton variant="secondary" onClick={() => setStatus("idle")}>
          Send another signal
        </UniverseButton>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <UniverseInput
          hideRequiredMark
          id="signal-name"
          name="name"
          label="Your Name"
          required
          placeholder="e.g. Ayesha Khan"
          autoComplete="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
        />
        <UniverseInput
          hideRequiredMark
          id="signal-email"
          name="email"
          type="email"
          label="Return Frequency (Email)"
          required
          placeholder="you@company.com"
          inputMode="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          icon={<FiMail className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <UniverseInput
        hideRequiredMark
        id="signal-subject"
        name="subject"
        label="Subject"
        required
        placeholder="Project collaboration, internship, or inquiry"
        value={formData.subject}
        onChange={handleChange}
        error={errors.subject}
      />

      <UniverseTextarea
        hideRequiredMark
        id="signal-message"
        name="message"
        label="Transmission Message"
        required
        rows={5}
        placeholder="Share a brief overview of what you are building or how we can work together..."
        value={formData.message}
        onChange={handleChange}
        error={errors.message}
      />

      {status === "error" ? (
        <p
          role="alert"
          className="rounded-md border border-universe-error/50 bg-universe-error-container/40 px-4 py-3 font-body text-body-md text-universe-on-error-container"
        >
          {errorMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <UniverseButton
          type="submit"
          loading={status === "loading"}
          disabled={status === "loading"}
          icon={<MdSensors className="h-5 w-5" aria-hidden="true" />}
        >
          {status === "loading" ? "Transmitting…" : "Send Signal"}
        </UniverseButton>
        <span className="font-label text-label-sm text-universe-on-surface-variant">
          Replies go to the email you share above.
        </span>
      </div>
    </form>
  );
}
