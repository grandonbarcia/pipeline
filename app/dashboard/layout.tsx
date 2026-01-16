import { isAuthenticatedNextjs } from "@convex-dev/auth/nextjs/server";
import { redirect } from "next/navigation";
import DashboardNav from "@/components/DashboardNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAuthenticatedNextjs())) {
    redirect("/signin");
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <DashboardNav />
      <main className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
        {children}
      </main>
    </div>
  );
}
