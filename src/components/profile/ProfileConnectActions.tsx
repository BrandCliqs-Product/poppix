"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, MessageSquare, UserPlus, X } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { ConnectionRecord } from "@/components/connect/ConnectClient";

interface ProfileConnectActionsProps {
  currentUserId: string;
  targetUserId: string;
  initialConnection: ConnectionRecord | null;
}

export function ProfileConnectActions({
  currentUserId,
  targetUserId,
  initialConnection,
}: ProfileConnectActionsProps) {
  const router = useRouter();
  const [rel, setRel] = useState<ConnectionRecord | null>(initialConnection);
  const [error, setError] = useState<string | null>(null);

  if (currentUserId === targetUserId) return null;

  const isIncoming =
    rel?.status === "pending" && rel.addressee_id === currentUserId;

  const handleConnect = async () => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error: insErr } = await supabase
      .from("connections")
      .insert({
        requester_id: currentUserId,
        addressee_id: targetUserId,
        status: "pending",
      })
      .select("*")
      .single();
    if (insErr) {
      setError(toFriendlyError(insErr));
      return;
    }
    setRel(data as ConnectionRecord);
    router.refresh();
  };

  const handleRespond = async (status: "accepted" | "declined") => {
    if (!rel) return;
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("connections")
      .update({ status })
      .eq("id", rel.id);
    if (updErr) {
      setError(toFriendlyError(updErr));
      return;
    }
    setRel({ ...rel, status });
    router.refresh();
  };

  const handleMessage = async () => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data: existing } = await supabase
      .from("conversations")
      .select("id")
      .or(
        `and(user_a.eq.${currentUserId},user_b.eq.${targetUserId}),and(user_a.eq.${targetUserId},user_b.eq.${currentUserId})`
      )
      .maybeSingle();

    let convoId = existing?.id;
    if (!convoId) {
      const { data: created, error: cErr } = await supabase
        .from("conversations")
        .insert({ user_a: currentUserId, user_b: targetUserId })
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

  return (
    <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.85rem" }}>
      <ErrorBanner message={error} />
      <div className="pp-row-gap">
        {(!rel || rel.status === "declined") && (
          <button className="btn btn-primary" onClick={handleConnect}>
            <UserPlus className="icon" /> Connect
          </button>
        )}
        {rel?.status === "pending" && !isIncoming && (
          <button className="btn btn-outline" disabled>
            Request Pending
          </button>
        )}
        {isIncoming && (
          <>
            <button
              className="btn btn-primary"
              onClick={() => handleRespond("accepted")}
            >
              <Check className="icon" /> Accept Request
            </button>
            <button
              className="btn btn-outline"
              onClick={() => handleRespond("declined")}
            >
              <X className="icon" /> Decline
            </button>
          </>
        )}
        {rel?.status === "accepted" && (
          <button className="btn btn-primary" onClick={handleMessage}>
            <MessageSquare className="icon" /> Message
          </button>
        )}
      </div>
    </div>
  );
}
