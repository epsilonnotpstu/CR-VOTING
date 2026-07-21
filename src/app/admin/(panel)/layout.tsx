import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-session";
import { isAuthorizedVoteViewer } from "@/lib/vote-viewer";
import { BrandMark } from "@/components/brand";
import { AdminNav, LogoutButton } from "@/components/admin/nav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: proxy already guards /admin/*, verify again here.
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || !(await verifyAdminToken(token))) {
    redirect("/admin/login");
  }

  const showVoteDetails = await isAuthorizedVoteViewer();

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex flex-col border-b border-line/60 bg-surface-2/60 md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 px-4 py-4">
          <BrandMark size={34} />
          <div>
            <p className="text-sm font-bold leading-tight">Admin Console</p>
            <p className="text-[10px] text-ink-muted">CR Election 2026</p>
          </div>
        </div>

        <AdminNav showVoteDetails={showVoteDetails} />

        <div className="mt-auto hidden p-3 md:block">
          <LogoutButton />
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-4xl">{children}</div>
        <div className="mx-auto mt-8 max-w-4xl md:hidden">
          <LogoutButton />
        </div>
      </main>
    </div>
  );
}
