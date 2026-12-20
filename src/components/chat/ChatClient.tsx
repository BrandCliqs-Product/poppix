"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Send } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export interface ConversationSummary {
  id: string;
  otherUser: { id: string; full_name: string; avatar_url: string | null };
}

interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export function ChatClient({
  userId,
  conversations,
  initialConvoId,
}: {
  userId: string;
  conversations: ConversationSummary[];
  initialConvoId?: string;
}) {
  const [activeId, setActiveId] = useState<string>(
    initialConvoId || conversations[0]?.id || ""
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    let cancelled = false;
    const load = async () => {
      const { data, error: mErr } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", activeId)
        .order("created_at", { ascending: true });
      if (!cancelled) {
        if (mErr) setError(toFriendlyError(mErr));
        else setMessages((data as ChatMessage[]) || []);
      }
      await supabase
        .from("messages")
        .update({ read_at: new Date().toISOString() })
        .eq("conversation_id", activeId)
        .neq("sender_id", userId)
        .is("read_at", null);
    };
    load();

    const channel = supabase
      .channel(`chat-${activeId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${activeId}`,
        },
        (payload: { new: unknown }) => {
          const msg = payload.new as ChatMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
          if (msg.sender_id !== userId) {
            supabase
              .from("messages")
              .update({ read_at: new Date().toISOString() })
              .eq("id", msg.id)
              .then(() => {});
          }
        }
      )
      .subscribe();

    const onFocus = () => load();
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
      supabase.removeChannel(channel);
    };
  }, [activeId, userId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeId) return;
    setError(null);
    setDraft("");

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessage = {
      id: tempId,
      conversation_id: activeId,
      sender_id: userId,
      body: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    const { data: inserted, error: insErr } = await supabase
      .from("messages")
      .insert({
        conversation_id: activeId,
        sender_id: userId,
        body: text,
      })
      .select("*")
      .single();

    if (insErr) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setDraft(text);
      setError(toFriendlyError(insErr, "Could not send message. Please try again."));
      return;
    }

    const saved = inserted as ChatMessage;
    setMessages((prev) => {
      const withoutTemp = prev.filter((m) => m.id !== tempId);
      return withoutTemp.some((m) => m.id === saved.id)
        ? withoutTemp
        : [...withoutTemp, saved];
    });

    await supabase
      .from("conversations")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", activeId);
  };

  if (conversations.length === 0) {
    return (
      <div className="pp-card pp-empty">
        <MessageSquare className="icon pp-empty-icon" />
        <h2>Your Poppix Chat</h2>
        <p className="pp-muted">
          Connect with marketers in Pop Connect to start a 1-to-1 conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="pp-chat-grid">
      <div className="pp-chat-pane" style={{ padding: "0.75rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>Messages</h2>
        <div style={{ display: "grid", gap: "0.4rem", overflowY: "auto" }}>
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className="pp-row-gap"
              style={{
                width: "100%",
                padding: "0.6rem",
                borderRadius: "var(--radius-sm)",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                background:
                  c.id === activeId ? "rgba(151, 196, 89, 0.16)" : "transparent",
              }}
            >
              <div className="pp-avatar" style={{ width: 36, height: 36 }}>
                {c.otherUser.full_name.slice(0, 1).toUpperCase()}
              </div>
              <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>
                {c.otherUser.full_name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pp-chat-pane">
        <ErrorBanner message={error} />
        <div className="pp-chat-msgs">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`pp-bubble ${m.sender_id === userId ? "me" : "them"}`}
            >
              {m.body}
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <form
          onSubmit={sendMessage}
          className="pp-row-gap"
          style={{ padding: "0.75rem", borderTop: "1px solid var(--border)" }}
        >
          <input
            className="pp-input"
            style={{ flex: 1 }}
            placeholder="Write a message..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" aria-label="Send">
            <Send className="icon" />
          </button>
        </form>
      </div>
    </div>
  );
}
