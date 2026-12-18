import Link from "next/link";
import { ArrowLeft, Lock, Users, MapPin, TrendingUp } from "lucide-react";
import { Card, Avatar, Button } from "@/components/ui";

type Row = {
  id: string;
  handle: string;
  name: string;
  avatarUrl: string | null;
  country: string | null;
  title: string | null;
  _count: { followers: number; trades: number };
};

export function FollowListView({
  handle,
  kind,
  locked,
  list,
}: {
  handle: string;
  kind: "followers" | "following";
  locked: boolean;
  list: Row[];
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Link href={`/u/${handle}`}>
          <Button variant="ghost" size="sm" className="gap-1.5"><ArrowLeft size={14} /> Back</Button>
        </Link>
        <h1 className="text-[20px] font-bold tracking-tight text-text">
          @{handle} <span className="text-muted">·</span> {kind === "followers" ? "Followers" : "Following"}
        </h1>
      </div>
      {locked ? (
        <Card className="p-12 text-center">
          <Lock size={22} className="mx-auto text-muted" />
          <div className="mt-3 text-[15px] font-semibold text-text">This profile is private</div>
        </Card>
      ) : list.length === 0 ? (
        <Card className="p-12 text-center">
          <Users size={22} className="mx-auto text-muted" />
          <div className="mt-3 text-[14px] font-semibold text-text">
            {kind === "followers" ? "No followers yet" : "Not following anyone yet"}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {list.map((u) => (
            <Link key={u.id} href={`/u/${u.handle}`}>
              <Card className="flex items-start gap-3 p-4 transition hover:border-border-strong">
                <Avatar name={u.name} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-semibold text-text">{u.name}</div>
                  <div className="truncate text-[12px] text-muted">@{u.handle}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
                    <span className="flex items-center gap-1"><Users size={11} /> {u._count.followers}</span>
                    <span className="flex items-center gap-1"><TrendingUp size={11} /> {u._count.trades}</span>
                    {u.country && <span className="flex items-center gap-1"><MapPin size={11} /> {u.country}</span>}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
