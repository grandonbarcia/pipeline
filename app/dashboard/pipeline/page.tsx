"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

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
  const [openCompanyDialog, setOpenCompanyDialog] = useState(false);

  const [newRole, setNewRole] = useState({
    title: "",
    companyId: "",
    status: "applied" as RoleStatus,
    salary: "",
    link: "",
  });
  const [openRoleDialog, setOpenRoleDialog] = useState(false);

  // Initialize companyId when companies load
  if (!newRole.companyId && companies.length > 0) {
    setNewRole((prev) => ({ ...prev, companyId: companies[0]._id }));
  }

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

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCompany({
        name: newCompany.name.trim(),
        website: newCompany.website.trim(),
        industry: newCompany.industry.trim(),
      });
      setNewCompany({ name: "", website: "", industry: "" });
      setOpenCompanyDialog(false);
      toast.success("Company added successfully");
    } catch (error) {
      toast.error("Failed to add company");
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.companyId) return;
    try {
      await createRole({
        title: newRole.title.trim(),
        companyId: newRole.companyId as Id<"companies">,
        status: newRole.status,
        salary: Number(newRole.salary) || 0,
        link: newRole.link.trim(),
      });
      setNewRole({
        title: "",
        companyId: companies[0]?._id ?? "",
        status: "applied",
        salary: "",
        link: "",
      });
      setOpenRoleDialog(false);
      toast.success("Role added successfully");
    } catch (error) {
      toast.error("Failed to add role");
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pipeline</h1>
          <p className="text-sm text-muted-foreground">
            Manage your job applications and track progress.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void seedDemoData({})}
          >
            Seed demo data
          </Button>

          <Dialog open={openCompanyDialog} onOpenChange={setOpenCompanyDialog}>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Company
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Company</DialogTitle>
                <DialogDescription>
                  Add a new company to track.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateCompany} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={newCompany.name}
                    onChange={(e) =>
                      setNewCompany((s) => ({ ...s, name: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={newCompany.website}
                    onChange={(e) =>
                      setNewCompany((s) => ({ ...s, website: e.target.value }))
                    }
                    placeholder="e.g. acme.com"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={newCompany.industry}
                    onChange={(e) =>
                      setNewCompany((s) => ({ ...s, industry: e.target.value }))
                    }
                  />
                </div>
                <DialogFooter>
                  <Button type="submit">Save Company</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={openRoleDialog} onOpenChange={setOpenRoleDialog}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Role
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Role</DialogTitle>
                <DialogDescription>
                  Track a new job opportunity.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateRole} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Job Title</Label>
                  <Input
                    id="title"
                    value={newRole.title}
                    onChange={(e) =>
                      setNewRole((s) => ({ ...s, title: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="company">Company</Label>
                  <Select
                    value={newRole.companyId}
                    onValueChange={(v) =>
                      setNewRole((s) => ({ ...s, companyId: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((c) => (
                        <SelectItem key={c._id} value={c._id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {companies.length === 0 && (
                    <p className="text-xs text-destructive">
                      Add a company first
                    </p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={newRole.status}
                    onValueChange={(v) =>
                      setNewRole((s) => ({ ...s, status: v as RoleStatus }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {columns.map((c) => (
                        <SelectItem key={c.key} value={c.key}>
                          {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="salary">Salary</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={newRole.salary}
                      onChange={(e) =>
                        setNewRole((s) => ({ ...s, salary: e.target.value }))
                      }
                      placeholder="Annual"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="link">Link</Label>
                    <Input
                      id="link"
                      value={newRole.link}
                      onChange={(e) =>
                        setNewRole((s) => ({ ...s, link: e.target.value }))
                      }
                      placeholder="Job post URL"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={companies.length === 0}>
                    Save Role
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="flex-1 min-h-0">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-full">
          {columns.map((column) => (
            <div
              key={column.key}
              className="flex flex-col bg-muted/50 rounded-lg border h-[500px] lg:h-full"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const roleId = e.dataTransfer.getData("roleId") as Id<"roles">;
                if (roleId) {
                  void updateRoleStatus({ id: roleId, status: column.key });
                  toast.success(`Moved to ${column.title}`);
                }
              }}
            >
              <div className="p-4 font-semibold text-sm flex items-center justify-between sticky top-0 bg-muted/50 rounded-t-lg z-10 backdrop-blur-sm">
                {column.title}
                <Badge variant="secondary" className="bg-background">
                  {rolesByStatus[column.key].length}
                </Badge>
              </div>
              <ScrollArea className="flex-1 px-3 pb-3">
                <div className="flex flex-col gap-3">
                  {rolesByStatus[column.key].map((role) => (
                    <Card
                      key={role._id}
                      className="cursor-move hover:shadow-md transition-all active:scale-95"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("roleId", role._id);
                      }}
                    >
                      <CardHeader className="p-4 space-y-1 pb-2">
                        <div
                          className="font-semibold text-sm truncate"
                          title={role.title}
                        >
                          {role.title}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {companiesById.get(role.companyId)?.name}
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 pt-2">
                        <div className="text-xs text-muted-foreground flex justify-between items-center">
                          <span>{formatMoney(role.salary)}</span>
                          {role.link && (
                            <a
                              href={role.link}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:underline text-primary"
                              onClick={(e) => e.stopPropagation()}
                            >
                              External Link
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {rolesByStatus[column.key].length === 0 && (
                    <div className="h-24 border-2 border-dashed rounded-lg border-muted-foreground/20 flex items-center justify-center text-xs text-muted-foreground">
                      No roles
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
