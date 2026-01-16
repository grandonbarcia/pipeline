"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={
        "px-3 py-2 rounded-lg text-sm font-medium transition-colors " +
        (active
          ? "bg-slate-900 text-white"
          : "text-slate-700 hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-slate-800")
      }
    >
      {label}
    </Link>
  );
}

export default function DashboardNav() {
  const { signOut } = useAuthActions();
  const router = useRouter();
  const viewer = useQuery(api.myFunctions.getViewer);

  return (
    <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/40 backdrop-blur">
      <div className="p-4 flex items-center justify-between md:justify-start md:flex-col md:items-start md:gap-3">
        <div>
          <div className="text-lg font-bold tracking-tight">Pipeline</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {viewer?.email ?? ""}
          </div>
        </div>
        <button
          className="md:hidden text-sm px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800"
          onClick={() =>
            void signOut().then(() => {
              router.push("/signin");
            })
          }
        >
          Sign out
        </button>
      </div>

      <nav className="px-3 pb-4 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
        <NavLink href="/dashboard/pipeline" label="Pipeline" />
        <NavLink href="/dashboard/companies" label="Companies" />
        <NavLink href="/dashboard/activity" label="Activity" />
        <NavLink href="/dashboard/tasks" label="Tasks" />
        <button
          className="hidden md:block text-left px-3 py-2 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800"
          onClick={() =>
            void signOut().then(() => {
              router.push("/signin");
            })
          }
        >
          Sign out
        </button>
      </nav>
    </aside>
  );
}
