import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getFollowList } from "@/lib/user-data";
import { FollowListView } from "../follow-list-view";

export default async function FollowingPage({ params }: { params: Promise<{ handle: string }> }) {
  await requireUser();
  const { handle } = await params;
  const data = await getFollowList(handle, "following");
  if (!data) notFound();
  return <FollowListView handle={handle} kind="following" locked={data.locked} list={data.list} />;
}
