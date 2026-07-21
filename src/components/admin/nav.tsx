"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/candidates", label: "Candidates" },
  { href: "/admin/timing", label: "Election Timing" },
];

const VOTES_LINK = { href: "/admin/votes", label: "Vote Details" };

export function AdminNav({ showVoteDetails }: { showVoteDetails: boolean }) {
  const pathname = usePathname();
  const links = showVoteDetails ? [...LINKS, VOTES_LINK] : LINKS;
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-electric-deep/20 text-sky-300"
                : "text-ink-muted hover:bg-surface-3 hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.replace("/admin/login");
        router.refresh();
      }}
      className="w-full rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink-muted transition hover:border-rose-400/40 hover:text-rose-300"
    >
      Sign out
    </button>
  );
}
