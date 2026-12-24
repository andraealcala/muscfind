"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/primitives";

interface FollowButtonProps {
  targetProfileId: string;
  currentUserId: string | null;
  initialFollowing: boolean;
  onCountChange?: (delta: number) => void;
}

export function FollowButton({
  targetProfileId,
  currentUserId,
  initialFollowing,
  onCountChange,
}: FollowButtonProps) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  const handleToggle = async () => {
    if (!currentUserId) {
      router.push("/login");
      return;
    }
    if (!isSupabaseConfigured() || busy) return;

    setBusy(true);
    try {
      const supabase = createClient();
      if (following) {
        const { error } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", currentUserId)
          .eq("following_id", targetProfileId);
        if (!error) {
          setFollowing(false);
          onCountChange?.(-1);
          router.refresh();
        }
      } else {
        const { error } = await supabase.from("follows").insert({
          follower_id: currentUserId,
          following_id: targetProfileId,
        });
        if (!error) {
          setFollowing(true);
          onCountChange?.(1);
          router.refresh();
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant={following ? "secondary" : "outline"}
      size="sm"
      onClick={handleToggle}
      disabled={busy}
      className={
        following
          ? "border-[#1DB954]/50 bg-[#0C100E]/60 text-[#1DB954]"
          : "border-[#0C100E]/40 bg-[#0C100E]/30 text-white hover:bg-[#0C100E]/60 hover:border-[#0C100E]"
      }
    >
      {following ? (
        <>
          <Check className="h-3.5 w-3.5" /> Following
        </>
      ) : (
        <>
          <UserPlus className="h-3.5 w-3.5" /> Follow
        </>
      )}
    </Button>
  );
}
