"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Search, UserPlus, Users, MapPin, TrendingUp, Loader2 } from "lucide-react";
import { Card, Input, Button, Avatar, Badge } from "@/components/ui";
import { searchUsers, followUser, unfollowUser } from "@/app/actions/social";

type TraderCard = {
  id: string;
  handle: string;
  name: string;
  avatarUrl: string | null;
  country: string | null;
  title: string | null;
  bio: string | null;
  _count: { followers: number; trades: number };
};

export function DiscoverClient({ initialSuggestions }: { initialSuggestions: TraderCard[] }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<TraderCard[] | null>(null);
  const [isSearching, setSearching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    const term = q.trim();
    if (!term) {
      setResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    timer.current = setTimeout(async () => {
      try {
        const r = await searchUsers({ q: term, take: 30 });
        setResults(r);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [q]);

  const showing = results ?? initialSuggestions;
  const heading = useMemo(() => (results ? `Search results for "${q}"` : "Suggested traders"), [results, q]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="display text-[26px] font-bold tracking-tight text-text">Discover traders</h1>
        <p className="mt-1 text-[13.5px] text-muted">
          Find traders by username or user ID. Follow them to see their public trading activity.
        </p>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search @handle, name, or user ID…"
          className="h-11 pl-10"
        />
        {isSearching && (
          <Loader2 size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-muted" />
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13.5px] font-semibold text-text">{heading}</h2>
          <span className="text-[12px] text-muted">{showing.length} result{showing.length === 1 ? "" : "s"}</span>
        </div>
        {showing.length === 0 ? (
          <Card className="p-12 text-center">
            <Users size={22} className="mx-auto text-muted" />
            <div className="mt-3 text-[14px] font-semibold text-text">No traders found</div>
            <div className="mt-1 text-[12.5px] text-muted">
              {results ? "Try a different handle or user ID." : "No public traders yet — be the first by making your profile public in Settings."}
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {showing.map((u) => (
              <TraderRow key={u.id} trader={u} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TraderRow({ trader }: { trader: TraderCard }) {
  const [following, setFollowing] = useState(false);
  const [pending, start] = useTransition();

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <Link href={`/u/${trader.handle}`}>
          <Avatar name={trader.name} size={44} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/u/${trader.handle}`} className="block">
            <div className="truncate text-[14px] font-semibold text-text hover:underline">{trader.name}</div>
            <div className="truncate text-[12.5px] text-muted">@{trader.handle}</div>
          </Link>
          {trader.title && <div className="mt-1 truncate text-[12px] text-text-2">{trader.title}</div>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
            <span className="flex items-center gap-1"><Users size={11} /> {trader._count.followers}</span>
            <span className="flex items-center gap-1"><TrendingUp size={11} /> {trader._count.trades} trades</span>
            {trader.country && <span className="flex items-center gap-1"><MapPin size={11} /> {trader.country}</span>}
          </div>
        </div>
        <Button
          variant={following ? "outline" : "primary"}
          size="sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              try {
                if (following) {
                  await unfollowUser(trader.id);
                  setFollowing(false);
                } else {
                  await followUser(trader.id);
                  setFollowing(true);
                }
              } catch {
                /* ignore */
              }
            })
          }
          className="gap-1.5"
        >
          {following ? <Badge tone="neutral">Following</Badge> : <><UserPlus size={13} /> Follow</>}
        </Button>
      </div>
    </Card>
  );
}
