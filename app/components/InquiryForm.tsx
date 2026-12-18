"use client";

import { useEffect, useRef, useState } from "react";
import Button from "./ui/Button";
import Icon from "./ui/Icon";
import { sendLeadEmails } from "@/lib/email";

type InquiryField = "name" | "email" | "phone" | "company" | "message";
type InquiryErrors = Partial<Record<InquiryField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

function read(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

/* Checked here so visitors get inline errors before anything is sent;
   /api/send-email repeats the required-field and email checks. */
function validate(values: Record<InquiryField, string>) {
  const errors: InquiryErrors = {};

  if (!values.name) errors.name = "Please enter your name.";
  else if (values.name.length > 100) errors.name = "Please keep your name under 100 characters.";

  if (!values.email) errors.email = "Please enter your email address.";
  else if (values.email.length > 254 || !EMAIL_PATTERN.test(values.email))
    errors.email = "Please enter a valid email address, like name@company.com.";

  if (!values.phone) errors.phone = "Please enter your phone or WhatsApp number.";
  else if (!PHONE_PATTERN.test(values.phone))
    errors.phone = "Please enter a valid phone number, like +91 98765 43210.";

  if (values.company.length > 120) errors.company = "Please keep this under 120 characters.";

  if (values.message.length < 10)
    errors.message = "Please tell us a little about what you need (at least 10 characters).";
  else if (values.message.length > 3000) errors.message = "Please keep your message under 3,000 characters.";

  return errors;
}

/* Field chrome. The resting border is n-500, not n-200/n-300: an input's
   edge is a non-text boundary and needs 3:1 against white
   (vrattiks-accessibility, "Contrast"); n-300 measures ~1.8:1. Focus is the
   shared border shift + glow (CLAUDE.md Design Taste, reference 3). */
const fieldBase =
  "w-full rounded-md border bg-n-0 px-4 py-3 text-[15px] text-n-900 touch:text-base transition-[border-color,box-shadow] duration-150 placeholder:text-n-500 focus:border-brand-secondary focus:shadow-[var(--shadow-glow)] focus:outline-none";

function fieldClass(invalid: boolean) {
  return `${fieldBase} ${invalid ? "border-sem-error-text" : "border-n-500"}`;
}

function Field({
  id,
  label,
  optional = false,
  error,
  children,
}: {
  id: InquiryField;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium text-n-800">
        {label}
        {optional ? <span className="font-normal text-n-600"> (optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[13.5px] leading-[1.45] text-sem-error-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function InquiryForm({ requestType = "Website Inquiry" }: { requestType?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<InquiryErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const pending = status === "sending";

  /* Move focus to where the visitor needs to look next: the first invalid
     field, or the confirmation once the message is sent. */
  useEffect(() => {
    if (status === "success") {
      successRef.current?.focus();
      return;
    }
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus();
    }
  }, [status, errors]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    const values: Record<InquiryField, string> = {
      name: read(formData, "name"),
      email: read(formData, "email"),
      phone: read(formData, "phone"),
      company: read(formData, "company"),
      message: read(formData, "message"),
    };

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setMessage("Please check the highlighted fields.");
      return;
    }

    setStatus("sending");
    setMessage("");
    try {
      await sendLeadEmails({ ...values, requestType, website: read(formData, "website") });
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "We couldn't send your message just now. Please try again in a few minutes.",
      );
    }
  }

  const describedBy = (field: InquiryField, hint?: string) =>
    [hint, errors[field] ? `${field}-error` : null].filter(Boolean).join(" ") || undefined;

  if (status === "success") {
    return (
      <div className="flex flex-col items-start gap-4 py-6" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sem-success-bg text-sem-success-text">
          <Icon name="check" className="h-6 w-6" />
        </span>
        <h3
          ref={successRef}
          tabIndex={-1}
          className="text-[24px] leading-[1.2] font-display font-bold text-n-900 focus:outline-none"
        >
          Thank you for reaching out.
        </h3>
        <p className="max-w-md text-[15px] leading-[1.6] text-n-600">
          Our team will get in touch with you soon. We&apos;ve also sent a confirmation to your email. If
          it&apos;s urgent, you can reach us using the details on this page.
        </p>
      </div>
    );
  }

  return (
    /* Uncontrolled fields: a failed submit keeps everything the visitor typed.
       method="post" keeps personal details out of the URL if someone submits
       before the page has hydrated. */
    <form ref={formRef} method="post" onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div aria-live="polite" aria-atomic="true">
        {status === "error" && message ? (
          <p className="rounded-md border border-sem-error/40 bg-sem-error-bg px-4 py-3 text-[14px] leading-[1.5] text-sem-error-text">
            {message}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
            className={fieldClass(!!errors.name)}
          />
        </Field>

        <Field id="email" label="Work email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email")}
            className={fieldClass(!!errors.email)}
          />
        </Field>

        <Field id="phone" label="Phone or WhatsApp" error={errors.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            maxLength={20}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy("phone")}
            className={fieldClass(!!errors.phone)}
          />
        </Field>

        <Field id="company" label="Business name" optional error={errors.company}>
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={120}
            aria-invalid={errors.company ? true : undefined}
            aria-describedby={describedBy("company")}
            className={fieldClass(!!errors.company)}
          />
        </Field>
      </div>

      <Field id="message" label="Tell us about your business" error={errors.message}>
        <p id="message-hint" className="-mt-1 text-[13.5px] leading-[1.5] text-n-600">
          What takes up your team&apos;s time, or where do enquiries slip through?
        </p>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={3000}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy("message", "message-hint")}
          className={`${fieldClass(!!errors.message)} resize-y`}
        />
      </Field>

      {/* Honeypot — off-screen and out of the tab order; people never see it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-1">
        <Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full disabled:cursor-wait disabled:opacity-70 sm:w-auto">
          {pending ? "Please wait…" : "Request a free consultation"}
        </Button>
      </div>
    </form>
  );
}
