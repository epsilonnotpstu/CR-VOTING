import "server-only";

import { auth } from "@/auth";

/**
 * Second gate for the vote-details viewer: on top of the admin session
 * (enforced by the proxy), the request must carry a Google user session
 * whose academicId is listed in VOTE_VIEWER_IDS.
 */
export async function isAuthorizedVoteViewer(): Promise<boolean> {
  const allowed = (process.env.VOTE_VIEWER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  if (allowed.length === 0) return false;

  const session = await auth();
  const academicId = session?.user?.academicId;
  return typeof academicId === "string" && allowed.includes(academicId);
}
