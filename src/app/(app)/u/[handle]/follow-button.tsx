"use client";

import { useState, useTransition } from "react";
import { Check, UserPlus } from "lucide-react";
import { Button } from "@/components/ui";
import { followUser, unfollowUser } from "@/app/actions/social";

export function FollowButton({ targetId, initialFollowing }: { targetId: string; initialFollowing: boolean }) {
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, start] = useTransition();
  return (
    <Button
      variant={following ? "outline" : "primary"}
      size="sm"
      disabled={pending}
      className="gap-1.5"
      onClick={() =>
        start(async () => {
          try {
            if (following) {
              await unfollowUser(targetId);
              setFollowing(false);
            } else {
              await followUser(targetId);
              setFollowing(true);
            }
          } catch {
            /* ignore */
          }
        })
      }
    >
      {following ? <><Check size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
    </Button>
  );
}
