"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLanding } from "@/context/LandingContext";
import { Icon } from "../ui/Icon";

const MAX_MESSAGE = 1000;
const INITIAL_FORM = { name: "", email: "", subject: "", message: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FormKey = keyof typeof INITIAL_FORM;

const VALIDATORS: Record<FormKey, (val: string) => string> = {
  name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
  email: (v) =>
    v.trim()
      ? EMAIL_RE.test(v.trim())
        ? ""
        : "Please enter a valid email address."
      : "Please enter your email.",
  subject: (v) => (v.trim().length < 3 ? "Please add a short subject." : ""),
  message: (v) =>
    v.trim().length < 10 ? "Your message should be at least 10 characters." : "",
};

function FormField({
  id,
  label,
  error,
  valid,
  children,
}: {
  id: string;
  label: string;
  error: string;
  valid: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`field ${error ? "invalid" : ""} ${valid ? "valid" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="field-control">
        {children}
        <span className="field-ok" aria-hidden="true">
          <Icon name="check" strokeWidth={2.6} />
        </span>
      </div>
      <p className="field-error" id={`${id}-err`} aria-live="polite">
        {error}
      </p>
    </div>
  );
}

export function ContactSection() {
  const { contactSubject } = useLanding();
  const [values, setValues] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState<Partial<Record<FormKey, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ name: string } | null>(null);
  const [lastSubjectKey, setLastSubjectKey] = useState<number | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  if (contactSubject && contactSubject.key !== lastSubjectKey) {
    setLastSubjectKey(contactSubject.key);
    setValues((prev) => ({ ...prev, subject: contactSubject.subject }));
    setTouched((prev) => ({ ...prev, subject: true }));
  }

  useEffect(() => {
    if (!contactSubject) return;
    const timer = setTimeout(
      () => nameRef.current?.focus({ preventScroll: true }),
      600
    );
    return () => clearTimeout(timer);
  }, [contactSubject]);

  const errors = Object.fromEntries(
    (Object.keys(VALIDATORS) as FormKey[]).map((key) => [
      key,
      VALIDATORS[key](values[key]),
    ])
  ) as Record<FormKey, string>;

  const readyCount = (Object.keys(VALIDATORS) as FormKey[]).filter(
    (key) => !errors[key]
  ).length;

  const bindField = (key: FormKey) => ({
    id: `cf-${key}`,
    name: key,
    value: values[key],
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      setValues((prev) => ({ ...prev, [key]: e.target.value }));
      setSubmitted(null);
    },
    onBlur: () => setTouched((prev) => ({ ...prev, [key]: true })),
    "aria-invalid": Boolean(touched[key] && errors[key]),
    "aria-describedby": `cf-${key}-err`,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setTouched({ name: true, email: true, subject: true, message: true });
    const firstErrorKey = (Object.keys(VALIDATORS) as FormKey[]).find(
      (key) => errors[key]
    );
    if (firstErrorKey) {
      const refMap = {
        name: nameRef,
        email: emailRef,
        subject: subjectRef,
        message: messageRef,
      };
      refMap[firstErrorKey].current?.focus();
      setSubmitted(null);
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setSubmitError(
          json.message || "Could not send your message. Please try again."
        );
        return;
      }
      const firstName = values.name.trim().split(" ")[0];
      setValues(INITIAL_FORM);
      setTouched({});
      setSubmitted({ name: firstName });
    } catch {
      setSubmitError(
        "Unable to send your message right now. Please email us at hello@poppixai.com."
      );
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_FORM);
    setTouched({});
    setSubmitError(null);
    setSubmitted(null);
  };

  const visibleError = (key: FormKey) => (touched[key] ? errors[key] : "");

  return (
    <section className="section" id="contact">
      <div className="container contact-inner">
        <div className="contact-copy reveal">
          <p className="eyebrow">Contact Us</p>
          <h2>
            Let&apos;s <span className="lime-text">talk.</span>
          </h2>
          <p>
            Questions, ideas or feedback about Poppix AI? Drop us a note and
            our team will get back to you.
          </p>
          <div className="contact-note">
            <Icon name="chat" />
            <p>
              Prefer email? Reach us directly at{" "}
              <a href="mailto:hello@poppixai.com" style={{ color: "var(--lime)", fontWeight: 700 }}>
                hello@poppixai.com
              </a>
              .
            </p>
          </div>
        </div>

        <form className="contact-form reveal" noValidate onSubmit={handleSubmit}>
          <div className="form-progress" aria-hidden="true">
            <div className="form-progress-bar">
              <i style={{ width: `${(readyCount / 4) * 100}%` }} />
            </div>
            <span>{readyCount}/4 ready</span>
          </div>

          <div className="field-row">
            <FormField
              id="cf-name"
              label="Name"
              error={visibleError("name")}
              valid={Boolean(touched.name && !errors.name)}
            >
              <input
                ref={nameRef}
                type="text"
                autoComplete="name"
                placeholder="Your name"
                maxLength={80}
                {...bindField("name")}
              />
            </FormField>
            <FormField
              id="cf-email"
              label="Email"
              error={visibleError("email")}
              valid={Boolean(touched.email && !errors.email)}
            >
              <input
                ref={emailRef}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={120}
                {...bindField("email")}
              />
            </FormField>
          </div>

          <FormField
            id="cf-subject"
            label="Subject"
            error={visibleError("subject")}
            valid={Boolean(touched.subject && !errors.subject)}
          >
            <input
              ref={subjectRef}
              type="text"
              placeholder="What's it about?"
              maxLength={120}
              {...bindField("subject")}
            />
          </FormField>

          <FormField
            id="cf-message"
            label="Message"
            error={visibleError("message")}
            valid={Boolean(touched.message && !errors.message)}
          >
            <textarea
              ref={messageRef}
              rows={5}
              placeholder="Tell us more…"
              maxLength={MAX_MESSAGE}
              {...bindField("message")}
            />
          </FormField>

          <p
            className={`char-count ${
              values.message.length > MAX_MESSAGE * 0.9 ? "warn" : ""
            }`}
          >
            {values.message.length}/{MAX_MESSAGE}
          </p>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
              {sending ? "Sending..." : "Submit"} <Icon name="arrow" />
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleReset}
            >
              Clear
            </button>
          </div>

          {submitError && (
            <p className="field-error" role="alert" style={{ marginTop: "0.75rem" }}>
              {submitError}
            </p>
          )}

          <div
            className={`form-status ${submitted ? "show" : ""}`}
            role="status"
            aria-live="polite"
          >
            {submitted && (
              <>
                <Icon name="check" strokeWidth={2.4} />
                <p>
                  Thanks, {submitted.name}! Your message has been sent to{" "}
                  <strong>hello@poppixai.com</strong>. We&apos;ll get back to
                  you soon.
                </p>
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
