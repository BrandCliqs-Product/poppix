"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, MessageSquare, UserPlus, Users, X } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Profile } from "@/types/app";

export interface ConnectionRecord {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: "pending" | "accepted" | "declined";
}

interface ConnectClientProps {
  userId: string;
  members: Profile[];
  initialConnections: ConnectionRecord[];
  initialQuery?: string;
}

export function ConnectClient({
  userId,
  members,
  initialConnections,
  initialQuery = "",
}: ConnectClientProps) {
  const router = useRouter();
  const [connections, setConnections] =
    useState<ConnectionRecord[]>(initialConnections);
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState<string | null>(null);

  const getRel = (otherId: string) =>
    connections.find(
      (c) =>
        (c.requester_id === userId && c.addressee_id === otherId) ||
        (c.addressee_id === userId && c.requester_id === otherId)
    );

  const sendRequest = async (targetId: string) => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error: insErr } = await supabase
      .from("connections")
      .insert({ requester_id: userId, addressee_id: targetId, status: "pending" })
      .select("*")
      .single();
    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }
    setConnections((prev) => [...prev, data as ConnectionRecord]);
    router.refresh();
  };

  const respond = async (id: string, status: "accepted" | "declined") => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("connections")
      .update({ status })
      .eq("id", id);
    if (updErr) {
      setError(toFriendlyError(updErr));
      return;
    }
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    router.refresh();
  };

  const startChat = async (otherId: string) => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .or(
        `and(user_a.eq.${userId},user_b.eq.${otherId}),and(user_a.eq.${otherId},user_b.eq.${userId})`
      )
      .maybeSingle();

    let convoId = existing?.id;
    if (!convoId) {
      const { data: created, error: cErr } = await supabase
        .from("conversations")
        .insert({ user_a: userId, user_b: otherId })
        .select("id")
        .single();
      if (cErr) {
        setError(toFriendlyError(cErr));
        return;
      }
      convoId = created.id;
    }
    router.push(`/chat?c=${convoId}`);
  };

  const incomingRequests = connections
    .filter((c) => c.status === "pending" && c.addressee_id === userId)
    .map((c) => ({
      rel: c,
      member: members.find((m) => m.id === c.requester_id),
    }))
    .filter((item): item is { rel: ConnectionRecord; member: Profile } =>
      Boolean(item.member)
    );

  const filtered = members.filter((m) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      m.full_name.toLowerCase().includes(q) ||
      (m.username || "").toLowerCase().includes(q) ||
      (m.headline || "").toLowerCase().includes(q) ||
      (m.marketing_role || "").toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      {incomingRequests.length > 0 && (
        <div className="pp-card" style={{ display: "grid", gap: "0.75rem", borderColor: "rgba(151, 196, 89, 0.4)" }}>
          <div className="pp-between">
            <h2 style={{ fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
              <Bell className="icon" style={{ color: "var(--lime)" }} />
              Connection Requests
            </h2>
            <span className="pp-pill">{incomingRequests.length} new</span>
          </div>

          <div style={{ display: "grid", gap: "0.6rem" }}>
            {incomingRequests.map(({ rel, member }) => (
              <div
                key={rel.id}
                className="pp-between"
                style={{
                  padding: "0.65rem 0.8rem",
                  background: "var(--bg-alt)",
                  borderRadius: "var(--radius-sm)",
                  flexWrap: "wrap",
                }}
              >
                <Link href={`/profile/${member.username || member.id}`} className="pp-row-gap">
                  <div className="pp-avatar" style={{ width: 38, height: 38 }}>
                    {(member.full_name || "P").slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                      {member.full_name}{" "}
                      {member.username && (
                        <span className="pp-dim">@{member.username}</span>
                      )}
                    </p>
                    <p className="pp-dim">{member.headline || member.marketing_role}</p>
                  </div>
                </Link>

                <div className="pp-row-gap" style={{ gap: "0.45rem" }}>
                  <button
                    className="btn btn-primary"
                    style={{ padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}
                    onClick={() => respond(rel.id, "accepted")}
                  >
                    <Check className="icon" /> Accept
                  </button>
                  <button
                    className="btn btn-outline"
                    style={{ padding: "0.4rem 0.7rem", fontSize: "0.8rem" }}
                    onClick={() => respond(rel.id, "declined")}
                  >
                    <X className="icon" /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
        <div className="pp-between">
          <h1 style={{ fontSize: "1.3rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <Users className="icon" style={{ color: "var(--lime)" }} />
            Pop Connect
          </h1>
          <span className="pp-dim">{filtered.length} marketers</span>
        </div>
        <input
          className="pp-input"
          type="search"
          placeholder="Filter by name, role, or headline..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ErrorBanner message={error} />
      </div>

      {filtered.length === 0 ? (
        <div className="pp-card pp-empty">
          <p className="pp-muted">No marketers match your search yet.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "0.9rem" }}>
          {filtered.map((m) => {
            const rel = getRel(m.id);
            const isIncoming =
              rel?.status === "pending" && rel.addressee_id === userId;
            return (
              <div
                key={m.id}
                className="pp-card pp-card-hover"
                style={{ display: "grid", gap: "0.65rem", alignContent: "space-between" }}
              >
                <Link href={`/profile/${m.username || m.id}`} className="pp-row-gap">
                  <div className="pp-avatar">
                    {m.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.avatar_url}
                        alt={m.full_name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      (m.full_name || "P").slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: "0.94rem" }}>
                      {m.full_name || "Poppix Member"}
                    </p>
                    {m.username && (
                      <p className="pp-dim" style={{ fontSize: "0.78rem" }}>
                        @{m.username}
                      </p>
                    )}
                    <p className="pp-dim" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.headline || m.marketing_role}
                    </p>
                  </div>
                </Link>

                <div className="pp-row-gap">
                  {(!rel || rel.status === "declined") && (
                    <button
                      className="btn btn-primary"
                      style={{ width: "100%", padding: "0.45rem 0.75rem", fontSize: "0.82rem" }}
                      onClick={() => sendRequest(m.id)}
                    >
                      <UserPlus className="icon" /> Connect
                    </button>
                  )}
                  {rel?.status === "pending" && !isIncoming && (
                    <button className="btn btn-outline" disabled style={{ width: "100%", padding: "0.45rem 0.75rem", fontSize: "0.82rem" }}>
                      Pending
                    </button>
                  )}
                  {isIncoming && rel && (
                    <>
                      <button
                        className="btn btn-primary"
                        style={{ flex: 1, padding: "0.42rem", fontSize: "0.8rem" }}
                        onClick={() => respond(rel.id, "accepted")}
                      >
                        <Check className="icon" /> Accept
                      </button>
                      <button
                        className="btn btn-outline"
                        style={{ padding: "0.42rem 0.6rem", fontSize: "0.8rem" }}
                        onClick={() => respond(rel.id, "declined")}
                      >
                        <X className="icon" />
                      </button>
                    </>
                  )}
                  {rel?.status === "accepted" && (
                    <button
                      className="btn btn-outline"
                      style={{ width: "100%", padding: "0.45rem 0.75rem", fontSize: "0.82rem" }}
                      onClick={() => startChat(m.id)}
                    >
                      <MessageSquare className="icon" /> Message
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
