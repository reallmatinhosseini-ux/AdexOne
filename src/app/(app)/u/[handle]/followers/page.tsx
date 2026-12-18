import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getFollowList } from "@/lib/user-data";
import { FollowListView } from "../follow-list-view";

export default async function FollowersPage({ params }: { params: Promise<{ handle: string }> }) {
  await requireUser();
  const { handle } = await params;
  const data = await getFollowList(handle, "followers");
  if (!data) notFound();
  return <FollowListView handle={handle} kind="followers" locked={data.locked} list={data.list} />;
}
