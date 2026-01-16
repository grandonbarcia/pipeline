"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
          <p className="text-sm text-muted-foreground">
            Companies you’re tracking.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>All Companies</CardTitle>
          <CardDescription>
            A list of all companies in your pipeline.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {companies.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <Building2 className="h-12 w-12 mb-4 opacity-20" />
              <p>No companies yet. Add one from the Pipeline page.</p>
              <Button variant="link" asChild className="mt-2">
                <Link href="/dashboard/pipeline">Go to Pipeline</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead className="text-right">Active Roles</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/dashboard/companies/${c._id}`}
                        className="hover:underline flex items-center gap-2"
                      >
                        <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center text-primary">
                          <Building2 className="h-4 w-4" />
                        </div>
                        {c.name}
                      </Link>
                    </TableCell>
                    <TableCell>{c.industry || "—"}</TableCell>
                    <TableCell>
                      {c.website ? (
                        <a
                          href={
                            c.website.startsWith("http")
                              ? c.website
                              : `https://${c.website}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Globe className="h-3 w-3" />
                          {c.website}
                        </a>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary">
                        {rolesByCompany.get(c._id) ?? 0}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
