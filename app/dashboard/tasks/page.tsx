"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

function formatDateTime(ms: number) {
  return new Date(ms).toLocaleString();
}

export default function TasksPage() {
  const roles = useQuery(api.roles.getRolesByUser, {}) ?? [];
  const tasks =
    useQuery(api.tasks.getTasksByUser, { includeCompleted: true }) ?? [];

  const createTask = useMutation(api.tasks.createTask);
  const setTaskCompleted = useMutation(api.tasks.setTaskCompleted);
  const deleteTask = useMutation(api.tasks.deleteTask);

  const rolesById = useMemo(() => {
    const map = new Map<string, (typeof roles)[number]>();
    for (const r of roles) map.set(r._id, r);
    return map;
  }, [roles]);

  const [newTask, setNewTask] = useState({
    title: "",
    dueDate: "",
    roleId: (roles[0]?._id ?? "") as string,
  });

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const sorted = useMemo(() => {
    return [...tasks].sort((a, b) => a.dueDate - b.dueDate);
  }, [tasks]);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Follow-ups and deadlines across roles.
        </p>
      </header>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
        <h2 className="font-semibold mb-3">Create task</h2>
        <form
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const dueDateMs = new Date(newTask.dueDate).getTime();
            if (
              !newTask.title.trim() ||
              !Number.isFinite(dueDateMs) ||
              !newTask.roleId
            )
              return;
            void createTask({
              title: newTask.title.trim(),
              dueDate: dueDateMs,
              roleId: newTask.roleId as Id<"roles">,
            }).then(() =>
              setNewTask((s) => ({ ...s, title: "", dueDate: "" })),
            );
          }}
        >
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            placeholder="Title"
            value={newTask.title}
            onChange={(e) =>
              setNewTask((s) => ({ ...s, title: e.target.value }))
            }
            required
          />
          <input
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            type="datetime-local"
            value={newTask.dueDate}
            onChange={(e) =>
              setNewTask((s) => ({ ...s, dueDate: e.target.value }))
            }
            required
          />
          <select
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
            value={newTask.roleId}
            onChange={(e) =>
              setNewTask((s) => ({ ...s, roleId: e.target.value }))
            }
            required
          >
            <option value="" disabled>
              Select role
            </option>
            {roles.map((r) => (
              <option key={r._id} value={r._id}>
                {r.title}
              </option>
            ))}
          </select>
          <button className="md:col-span-3 rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium">
            Create task
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
          {tasks.length} tasks
        </div>
        <div className="p-4 flex flex-col gap-2">
          {sorted.length === 0 ? (
            <div className="text-sm text-slate-600 dark:text-slate-400">
              No tasks yet.
            </div>
          ) : (
            sorted.map((t) => {
              const overdue = !t.completed && t.dueDate < now;
              const role = rolesById.get(t.roleId);
              return (
                <div
                  key={t._id}
                  className={
                    "rounded-lg border p-3 flex items-start justify-between gap-3 " +
                    (overdue
                      ? "border-rose-300 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30"
                      : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950")
                  }
                >
                  <label className="flex items-start gap-3 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={(e) =>
                        void setTaskCompleted({
                          id: t._id,
                          completed: e.target.checked,
                        })
                      }
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium break-words">
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        Due {formatDateTime(t.dueDate)}
                        {role ? (
                          <>
                            <span className="mx-2">•</span>
                            <Link
                              href={`/dashboard/roles/${role._id}`}
                              className="hover:underline"
                            >
                              {role.title}
                            </Link>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </label>
                  <button
                    className="text-sm text-rose-700 hover:underline dark:text-rose-300"
                    onClick={() => void deleteTask({ id: t._id })}
                  >
                    Delete
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
