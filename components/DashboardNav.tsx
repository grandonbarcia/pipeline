"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Briefcase,
  Building2,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Activity,
} from "lucide-react";

function NavLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: any;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground",
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}

export default function DashboardNav() {
  const { signOut } = useAuthActions();
  const router = useRouter();
  const viewer = useQuery(api.myFunctions.getViewer);

  const handleSignOut = () => {
    void signOut().then(() => {
      router.push("/signin");
    });
  };

  return (
    <aside className="w-full md:w-64 flex-col border-b md:border-b-0 md:border-r bg-sidebar md:h-screen md:sticky md:top-0">
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b md:border-none">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-sidebar-foreground">
              Pipeline
            </div>
            {viewer?.email && (
              <div
                className="text-xs text-muted-foreground truncate max-w-[150px]"
                title={viewer.email}
              >
                {viewer.email}
              </div>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        <NavLink
          href="/dashboard/pipeline"
          label="Pipeline"
          icon={LayoutDashboard}
        />
        <NavLink
          href="/dashboard/companies"
          label="Companies"
          icon={Building2}
        />
        <NavLink href="/dashboard/activity" label="Activity" icon={Activity} />
        <NavLink href="/dashboard/tasks" label="Tasks" icon={CheckSquare} />
      </nav>

      <div className="p-4 border-t hidden md:block">
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
