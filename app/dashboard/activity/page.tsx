"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function ActivityPage() {
  const activity =
    useQuery(api.activity.getActivityByUser, { limit: 200 }) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Activity</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Live audit feed across your pipeline.
        </p>
      </header>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
          Latest events
        </div>
        <div className="p-4 flex flex-col gap-3">
          {activity.length === 0 ? (
            <div className="text-sm text-slate-600 dark:text-slate-400">
              No activity yet.
            </div>
          ) : (
            activity.map((a) => (
              <div key={a._id} className="text-sm">
                <div className="text-slate-800 dark:text-slate-200">
                  {a.message}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(a.createdAt).toLocaleString()} • {a.type}
                </div>
                {a.entityType === "role" ? (
                  <div className="mt-1">
                    <Link
                      href={`/dashboard/roles/${a.entityId}`}
                      className="text-xs text-slate-700 hover:underline dark:text-slate-300"
                    >
                      View role
                    </Link>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
