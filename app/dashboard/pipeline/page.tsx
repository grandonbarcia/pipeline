"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type RoleStatus = "applied" | "screen" | "onsite" | "offer" | "rejected";

const columns: Array<{ key: RoleStatus; title: string }> = [
  { key: "applied", title: "Applied" },
  { key: "screen", title: "Screen" },
  { key: "onsite", title: "Onsite" },
  { key: "offer", title: "Offer" },
  { key: "rejected", title: "Rejected" },
];

function formatMoney(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return "—";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PipelinePage() {
  const companies = useQuery(api.companies.getCompaniesByUser) ?? [];
  const roles = useQuery(api.roles.getRolesByUser, {}) ?? [];

  const createCompany = useMutation(api.companies.createCompany);
  const createRole = useMutation(api.roles.createRole);
  const updateRoleStatus = useMutation(api.roles.updateRoleStatus);
  const seedDemoData = useMutation(api.seed.seedDemoData);

  const companiesById = useMemo(() => {
    const map = new Map<string, (typeof companies)[number]>();
    for (const c of companies) map.set(c._id, c);
    return map;
  }, [companies]);

  const [newCompany, setNewCompany] = useState({
    name: "",
    website: "",
    industry: "",
  });

  const [newRole, setNewRole] = useState({
    title: "",
    companyId: (companies[0]?._id ?? "") as string,
    status: "applied" as RoleStatus,
    salary: "",
    link: "",
  });

  const rolesByStatus = useMemo(() => {
    const buckets: Record<RoleStatus, typeof roles> = {
      applied: [],
      screen: [],
      onsite: [],
      offer: [],
      rejected: [],
    };
    for (const role of roles) {
      (buckets[role.status as RoleStatus] ?? buckets.applied).push(role);
    }
    return buckets;
  }, [roles]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Pipeline</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Drag roles between stages. Updates sync live across tabs.
            </p>
          </div>
          <button
            className="rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 px-3 py-2 text-sm font-medium"
            onClick={() => void seedDemoData({})}
          >
            Seed demo data
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
          <h2 className="font-semibold mb-3">Add company</h2>
          <form
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void createCompany({
                name: newCompany.name.trim(),
                website: newCompany.website.trim(),
                industry: newCompany.industry.trim(),
              }).then(() => {
                setNewCompany({ name: "", website: "", industry: "" });
              });
            }}
          >
            <input
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              placeholder="Name"
              value={newCompany.name}
              onChange={(e) =>
                setNewCompany((s) => ({ ...s, name: e.target.value }))
              }
              required
            />
            <input
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              placeholder="Website"
              value={newCompany.website}
              onChange={(e) =>
                setNewCompany((s) => ({ ...s, website: e.target.value }))
              }
              required
            />
            <input
              className="md:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              placeholder="Industry"
              value={newCompany.industry}
              onChange={(e) =>
                setNewCompany((s) => ({ ...s, industry: e.target.value }))
              }
              required
            />
            <button className="md:col-span-2 rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium">
              Create company
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
          <h2 className="font-semibold mb-3">Add role</h2>
          <form
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void createRole({
                title: newRole.title.trim(),
                companyId: newRole.companyId as Id<"companies">,
                status: newRole.status,
                salary: Number(newRole.salary || 0),
                link: newRole.link.trim(),
              }).then(() => {
                setNewRole((s) => ({ ...s, title: "", salary: "", link: "" }));
              });
            }}
          >
            <input
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              placeholder="Title"
              value={newRole.title}
              onChange={(e) =>
                setNewRole((s) => ({ ...s, title: e.target.value }))
              }
              required
            />
            <select
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              value={newRole.companyId}
              onChange={(e) =>
                setNewRole((s) => ({ ...s, companyId: e.target.value }))
              }
              required
            >
              <option value="" disabled>
                Select company
              </option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              value={newRole.status}
              onChange={(e) =>
                setNewRole((s) => ({
                  ...s,
                  status: e.target.value as RoleStatus,
                }))
              }
            >
              {columns.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.title}
                </option>
              ))}
            </select>
            <input
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              placeholder="Salary (number)"
              inputMode="numeric"
              value={newRole.salary}
              onChange={(e) =>
                setNewRole((s) => ({ ...s, salary: e.target.value }))
              }
            />
            <input
              className="md:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              placeholder="Link"
              value={newRole.link}
              onChange={(e) =>
                setNewRole((s) => ({ ...s, link: e.target.value }))
              }
              required
            />
            <button className="md:col-span-2 rounded-lg bg-slate-900 text-white px-3 py-2 text-sm font-medium disabled:opacity-50">
              Create role
            </button>
          </form>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {columns.map((col) => (
          <div
            key={col.key}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const roleId = e.dataTransfer.getData("text/roleId");
              if (!roleId) return;
              void updateRoleStatus({
                id: roleId as Id<"roles">,
                status: col.key,
              });
            }}
          >
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="font-semibold">{col.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {rolesByStatus[col.key].length}
              </div>
            </div>
            <div className="p-3 flex flex-col gap-2 min-h-24">
              {rolesByStatus[col.key].length === 0 ? (
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  No roles
                </div>
              ) : (
                rolesByStatus[col.key].map((role) => {
                  const company = companiesById.get(role.companyId);
                  return (
                    <div
                      key={role._id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/roleId", role._id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/dashboard/roles/${role._id}`}
                            className="font-medium text-sm hover:underline break-words"
                          >
                            {role.title}
                          </Link>
                          <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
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
                            {role.salary > 0
                              ? ` • ${formatMoney(role.salary)}`
                              : ""}
                          </div>
                        </div>
                        <a
                          href={role.link}
                          target="_blank"
                          className="text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                          Link
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
