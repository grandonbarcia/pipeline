"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function CompaniesPage() {
  const companies = useQuery(api.companies.getCompaniesByUser) ?? [];
  const roles = useQuery(api.roles.getRolesByUser, {}) ?? [];

  const rolesByCompany = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of roles)
      map.set(r.companyId, (map.get(r.companyId) ?? 0) + 1);
    return map;
  }, [roles]);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Companies you’re tracking.
        </p>
      </header>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
          {companies.length} companies
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {companies.length === 0 ? (
            <div className="p-4 text-sm text-slate-600 dark:text-slate-400">
              No companies yet. Add one from the Pipeline page.
            </div>
          ) : (
            companies.map((c) => (
              <div
                key={c._id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <Link
                    href={`/dashboard/companies/${c._id}`}
                    className="font-medium hover:underline"
                  >
                    {c.name}
                  </Link>
                  <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    {c.industry} • {c.website}
                  </div>
                </div>
                <div className="text-sm text-slate-700 dark:text-slate-300">
                  {rolesByCompany.get(c._id) ?? 0} roles
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
