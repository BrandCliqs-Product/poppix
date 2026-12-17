"use client";

import { useState, type FormEvent } from "react";
import { Heart, Loader2, Send, X } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { CARE_TOPICS } from "@/data/about";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function PopCareWidget() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState(CARE_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(null);

    if (message.trim().length < 10) {
      setError("Please share at least 10 characters so our team can help.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Please sign in to send a POP Care request.");
        return;
      }

      const { error: insErr } = await supabase.from("care_tickets").insert({
        user_id: user.id,
        topic,
        message: message.trim(),
      });
      if (insErr) {
        setError(toFriendlyError(insErr));
        return;
      }

      setMessage("");
      setSent("Thanks! Your POP Care request has been received.");
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        className="pp-care-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close POP Care" : "Open POP Care support"}
      >
        {open ? <X className="icon" /> : <Heart className="icon" />}
        <span>POP Care</span>
      </button>

      {open && (
        <div className="pp-care-box" role="dialog" aria-label="POP Care Support">
          <div
            className="pp-between"
            style={{
              padding: "0.85rem 1rem",
              background: "var(--surface-2)",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <strong style={{ fontSize: "0.95rem" }}>POP Care Support</strong>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              style={{ background: "none", border: "none", cursor: "pointer" }}
            >
              <X className="icon" />
            </button>
          </div>

          <div style={{ padding: "1rem", overflowY: "auto" }}>
            <p className="pp-muted" style={{ fontSize: "0.84rem", marginBottom: "0.75rem" }}>
              Need help with your account, posts, or partnerships? Send us a
              note below.
            </p>

            <ErrorBanner message={error} />
            <ErrorBanner message={sent} type="success" />

            <form className="pp-form" onSubmit={handleSubmit}>
              <div className="pp-field">
                <label htmlFor="care-topic">Topic</label>
                <select
                  id="care-topic"
                  className="pp-select"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  {CARE_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pp-field">
                <label htmlFor="care-msg">Message</label>
                <textarea
                  id="care-msg"
                  rows={3}
                  className="pp-textarea"
                  placeholder="How can we help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <Loader2 className="icon" /> : <Send className="icon" />}
                {loading ? "Sending..." : "Send to POP Care"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
