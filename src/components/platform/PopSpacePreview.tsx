"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BrandMark } from "../ui/BrandMark";
import { Icon } from "../ui/Icon";

const REPLIES = [
  "Love that! 🙌",
  "Let's swap notes sometime.",
  "Welcome to Pop Space! 🎉",
  "Great to connect 🔥",
];

interface ChatMsg {
  id: number;
  from: "in" | "out";
  text: string;
}

export function PopSpacePreview() {
  const [status, setStatus] = useState<"idle" | "pending" | "connected">("idle");
  const [liked, setLiked] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: 1, from: "in", text: "Hey! Loved your last post 🔥" },
  ]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, typing]);

  const handleConnect = () => {
    if (status === "connected") {
      setStatus("idle");
      return;
    }
    setStatus("pending");
    timersRef.current.push(setTimeout(() => setStatus("connected"), 900));
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { id: Date.now(), from: "out", text }]);
    setDraft("");
    setTyping(true);
    timersRef.current.push(
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            from: "in",
            text: REPLIES[prev.length % REPLIES.length],
          },
        ]);
      }, 1100)
    );
  };

  return (
    <div className="pv-popspace">
      <div className="pv-profile">
        <div className="pv-cover" />
        <div className="pv-avatar">
          <BrandMark />
        </div>
        <div className="pv-lines">
          <i className="w-60" />
          <i className="w-40" />
        </div>
        <div className="pv-btns">
          <button className={`pv-btn primary ${status}`} onClick={handleConnect}>
            {status === "idle" && (
              <>
                <Icon name="plus" strokeWidth={2.4} />
                Connect
              </>
            )}
            {status === "pending" && (
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
            )}
            {status === "connected" && (
              <>
                <Icon name="check" strokeWidth={2.4} />
                Connected
              </>
            )}
          </button>
          <button
            className={`pv-btn like ${liked ? "on" : ""}`}
            onClick={() => setLiked((prev) => !prev)}
            aria-pressed={liked}
          >
            <Icon name="heart" />
            {liked ? "Popped" : "Pop"}
          </button>
        </div>
      </div>

      <div className="pv-chat">
        <div className="pv-chat-head">
          <span className="online" />
          Chat
        </div>
        <div className="pv-chat-list" ref={listRef}>
          {messages.map((m) => (
            <div key={m.id} className={`msg ${m.from}`}>
              {m.text}
            </div>
          ))}
          {typing && (
            <div className="msg in typing">
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
            </div>
          )}
        </div>
        <form className="pv-chat-form" onSubmit={handleSend}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Say hi…"
            maxLength={80}
            aria-label="Type a message (preview)"
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim()}>
            <Icon name="send" />
          </button>
        </form>
      </div>
    </div>
  );
}
