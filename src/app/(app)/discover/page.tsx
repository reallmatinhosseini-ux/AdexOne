import { requireUser } from "@/lib/auth";
import { suggestedTraders } from "@/app/actions/social";
import { DiscoverClient } from "./discover-client";

export const metadata = { title: "Discover · Adex ONE" };

export default async function DiscoverPage() {
  await requireUser();
  const suggestions = await suggestedTraders(24);
  return <DiscoverClient initialSuggestions={suggestions} />;
}
