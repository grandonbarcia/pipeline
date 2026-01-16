"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type RoleStatus = "applied" | "screen" | "onsite" | "offer" | "rejected";

const statusOptions: Array<{ key: RoleStatus; label: string }> = [
  { key: "applied", label: "Applied" },
  { key: "screen", label: "Screen" },
  { key: "onsite", label: "Onsite" },
  { key: "offer", label: "Offer" },
  { key: "rejected", label: "Rejected" },
];

function formatDateTime(ms: number) {
  return new Date(ms).toLocaleString();
}

export default function RolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const roleId = id as Id<"roles">;

  const role = useQuery(api.roles.getRoleById, { id: roleId });
  const company = useQuery(api.companies.getCompanyById, {
    id: role?.companyId,
  });

  const interviews =
    useQuery(api.interviews.getInterviewsByRole, { roleId }) ?? [];
  const notes =
    useQuery(api.notes.getNotesForEntity, {
      entityType: "role",
      entityId: roleId,
    }) ?? [];
  const tasks = useQuery(api.tasks.getTasksByRole, { roleId }) ?? [];

  const activity =
    useQuery(api.activity.getActivityForEntity, {
      entityType: "role",
      entityId: roleId,
      limit: 100,
    }) ?? [];

  const updateRoleStatus = useMutation(api.roles.updateRoleStatus);
  const createInterview = useMutation(api.interviews.createInterview);
  const createNote = useMutation(api.notes.createNote);
  const createTask = useMutation(api.tasks.createTask);
  const setTaskCompleted = useMutation(api.tasks.setTaskCompleted);

  const [newInterview, setNewInterview] = useState({
    stage: "",
    date: "",
    notes: "",
  });

  const [newNote, setNewNote] = useState("");

  const [newTask, setNewTask] = useState({ title: "", dueDate: "" });

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const overdueTasks = useMemo(() => {
    return tasks.filter((t) => !t.completed && t.dueDate < now);
  }, [tasks, now]);

  if (role === undefined || company === undefined) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-400">Loading…</div>
    );
  }

  if (role === null) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-400">
        Role not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">{role.title}</h1>
        <div className="text-sm text-slate-600 dark:text-slate-400">
          {company ? (
            <Link
              href={`/dashboard/companies/${company._id}`}
              className="hover:underline"
            >
              {company.name}
            </Link>
          ) : (
            "Unknown company"
          )}
          <span className="mx-2">•</span>
          <a href={role.link} target="_blank" className="hover:underline">
            Job link
          </a>
        </div>
      </header>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Status
            </div>
            <div className="font-semibold">{role.status}</div>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              value={role.status}
              onChange={(e) => {
                void updateRoleStatus({
                  id: roleId,
                  status: e.target.value as RoleStatus,
                });
              }}
            >
              {statusOptions.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Salary: {role.salary > 0 ? role.salary.toLocaleString() : "—"}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Interviews
          </div>
          <div className="p-4">
            <form
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const dateMs = new Date(newInterview.date).getTime();
                if (!newInterview.stage.trim() || !Number.isFinite(dateMs))
                  return;
                void createInterview({
                  roleId,
                  stage: newInterview.stage.trim(),
                  date: dateMs,
                  notes: newInterview.notes.trim(),
                }).then(() =>
                  setNewInterview({ stage: "", date: "", notes: "" }),
                );
              }}
            >
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                placeholder="Stage (e.g. Recruiter screen)"
                value={newInterview.stage}
                onChange={(e) =>
                  setNewInterview((s) => ({ ...s, stage: e.target.value }))
                }
                required
              />
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                type="datetime-local"
                value={newInterview.date}
                onChange={(e) =>
                  setNewInterview((s) => ({ ...s, date: e.target.value }))
                }
                required
              />
              <textarea
                className="md:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm min-h-20"
                placeholder="Notes (optional)"
                value={newInterview.notes}
                onChange={(e) =>
                  setNewInterview((s) => ({ ...s, notes: e.target.value }))
                }
              />
              <button className="md:col-span-2 rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium">
                Add interview
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-3">
              {interviews.length === 0 ? (
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  No interviews yet.
                </div>
              ) : (
                interviews.map((i) => (
                  <div
                    key={i._id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <div className="font-medium text-sm">{i.stage}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {formatDateTime(i.date)}
                    </div>
                    {i.notes ? (
                      <div className="mt-2 text-sm whitespace-pre-wrap">
                        {i.notes}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Notes
          </div>
          <div className="p-4">
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const body = newNote.trim();
                if (!body) return;
                void createNote({
                  entityType: "role",
                  entityId: roleId,
                  body,
                }).then(() => setNewNote(""));
              }}
            >
              <textarea
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm min-h-24"
                placeholder="Add a note…"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <button className="rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium">
                Add note
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-3">
              {notes.length === 0 ? (
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  No notes yet.
                </div>
              ) : (
                notes.map((n) => (
                  <div
                    key={n._id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <div className="text-sm whitespace-pre-wrap">{n.body}</div>
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Updated {formatDateTime(n.updatedAt)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Tasks
            {overdueTasks.length > 0 ? (
              <span className="ml-2 text-xs text-rose-700 dark:text-rose-300">
                {overdueTasks.length} overdue
              </span>
            ) : null}
          </div>
          <div className="p-4">
            <form
              className="grid grid-cols-1 md:grid-cols-2 gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const dueDateMs = new Date(newTask.dueDate).getTime();
                if (!newTask.title.trim() || !Number.isFinite(dueDateMs))
                  return;
                void createTask({
                  roleId,
                  title: newTask.title.trim(),
                  dueDate: dueDateMs,
                }).then(() => setNewTask({ title: "", dueDate: "" }));
              }}
            >
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                placeholder="Task title"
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
              <button className="md:col-span-2 rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium">
                Create task
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-2">
              {tasks.length === 0 ? (
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  No tasks yet.
                </div>
              ) : (
                tasks.map((t) => {
                  const overdue = !t.completed && t.dueDate < now;
                  return (
                    <label
                      key={t._id}
                      className={
                        "flex items-start gap-3 rounded-lg border p-3 cursor-pointer " +
                        (overdue
                          ? "border-rose-300 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30"
                          : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950")
                      }
                    >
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
                      <div className="flex-1">
                        <div className="text-sm font-medium">{t.title}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          Due {formatDateTime(t.dueDate)}
                        </div>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Activity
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
                    {formatDateTime(a.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
