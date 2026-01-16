"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export default function CompanyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const companyId = id as Id<"companies">;

  const company = useQuery(api.companies.getCompanyById, { id: companyId });
  const roles = useQuery(api.roles.getRolesByCompany, { companyId }) ?? [];
  const contacts =
    useQuery(api.contacts.getContactsByCompany, { companyId }) ?? [];
  const notes =
    useQuery(api.notes.getNotesForEntity, {
      entityType: "company",
      entityId: companyId,
    }) ?? [];

  const activity =
    useQuery(api.activity.getActivityByUser, { limit: 200 }) ?? [];

  const createContact = useMutation(api.contacts.createContact);
  const deleteContact = useMutation(api.contacts.deleteContact);
  const createNote = useMutation(api.notes.createNote);

  const roleIds = useMemo(() => new Set(roles.map((r) => r._id)), [roles]);
  const relevantActivity = useMemo(() => {
    return activity.filter((a) =>
      a.entityType === "company"
        ? a.entityId === companyId
        : a.entityType === "role"
          ? roleIds.has(a.entityId as Id<"roles">)
          : false,
    );
  }, [activity, companyId, roleIds]);

  const [newContact, setNewContact] = useState({
    name: "",
    email: "",
    role: "",
  });

  const [newNote, setNewNote] = useState("");

  if (company === undefined) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-400">Loading…</div>
    );
  }

  if (company === null) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-400">
        Company not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
        <div className="text-sm text-slate-600 dark:text-slate-400">
          <a className="hover:underline" href={company.website} target="_blank">
            {company.website}
          </a>
          <span className="mx-2">•</span>
          <span>{company.industry}</span>
        </div>
      </header>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Roles
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {roles.length === 0 ? (
              <div className="p-4 text-sm text-slate-600 dark:text-slate-400">
                No roles yet.
              </div>
            ) : (
              roles.map((r) => (
                <div
                  key={r._id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/roles/${r._id}`}
                      className="font-medium hover:underline"
                    >
                      {r.title}
                    </Link>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {r.status}
                    </div>
                  </div>
                  <a
                    href={r.link}
                    target="_blank"
                    className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    Link
                  </a>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Contacts
          </div>
          <div className="p-4">
            <form
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void createContact({
                  companyId,
                  name: newContact.name.trim(),
                  email: newContact.email.trim(),
                  role: newContact.role.trim(),
                }).then(() => setNewContact({ name: "", email: "", role: "" }));
              }}
            >
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                placeholder="Name"
                value={newContact.name}
                onChange={(e) =>
                  setNewContact((s) => ({ ...s, name: e.target.value }))
                }
                required
              />
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                placeholder="Email"
                type="email"
                value={newContact.email}
                onChange={(e) =>
                  setNewContact((s) => ({ ...s, email: e.target.value }))
                }
                required
              />
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
                placeholder="Role"
                value={newContact.role}
                onChange={(e) =>
                  setNewContact((s) => ({ ...s, role: e.target.value }))
                }
                required
              />
              <button className="md:col-span-3 rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium">
                Add contact
              </button>
            </form>

            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {contacts.length === 0 ? (
                <div className="py-3 text-sm text-slate-600 dark:text-slate-400">
                  No contacts yet.
                </div>
              ) : (
                contacts.map((c) => (
                  <div
                    key={c._id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-sm">{c.name}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {c.role} • {c.email}
                      </div>
                    </div>
                    <button
                      className="text-sm text-rose-700 hover:underline dark:text-rose-300"
                      onClick={() => void deleteContact({ id: c._id })}
                    >
                      Delete
                    </button>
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
                  entityType: "company",
                  entityId: companyId,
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
                      Updated {new Date(n.updatedAt).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-semibold">
            Activity
          </div>
          <div className="p-4 flex flex-col gap-3">
            {relevantActivity.length === 0 ? (
              <div className="text-sm text-slate-600 dark:text-slate-400">
                No activity yet.
              </div>
            ) : (
              relevantActivity.map((a) => (
                <div key={a._id} className="text-sm">
                  <div className="text-slate-800 dark:text-slate-200">
                    {a.message}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(a.createdAt).toLocaleString()}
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
