import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

const roleStatus = v.union(
  v.literal("applied"),
  v.literal("screen"),
  v.literal("onsite"),
  v.literal("offer"),
  v.literal("rejected"),
);

export type RoleStatus = "applied" | "screen" | "onsite" | "offer" | "rejected";

async function insertStatusChangeActivity(
  ctx: MutationCtx,
  params: {
    roleId: Id<"roles">;
    userId: Id<"users">;
    from: RoleStatus;
    to: RoleStatus;
    title: string;
  },
) {
  await ctx.db.insert("activity", {
    type: "status_change",
    entityType: "role",
    entityId: params.roleId,
    message: `Role \"${params.title}\" moved from ${params.from} → ${params.to}`,
    userId: params.userId,
    createdAt: nowMs(),
  });
}

export const getRolesByUser = query({
  args: {
    status: v.optional(roleStatus),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    if (args.status) {
      return await ctx.db
        .query("roles")
        .withIndex("by_userId_status", (q) =>
          q.eq("userId", userId).eq("status", args.status!),
        )
        .order("desc")
        .collect();
    }

    return await ctx.db
      .query("roles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const getRoleById = query({
  args: {
    id: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const role = await ctx.db.get(args.id);
    if (!role || role.userId !== userId) return null;
    return role;
  },
});

export const getRolesByCompany = query({
  args: {
    companyId: v.id("companies"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("roles")
      .withIndex("by_userId_companyId", (q) =>
        q.eq("userId", userId).eq("companyId", args.companyId),
      )
      .order("desc")
      .collect();
  },
});

export const createRole = mutation({
  args: {
    title: v.string(),
    companyId: v.id("companies"),
    status: roleStatus,
    salary: v.number(),
    link: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const company = await ctx.db.get(args.companyId);
    if (!company || company.userId !== userId) throw new Error("Not found");

    return await ctx.db.insert("roles", {
      ...args,
      userId,
      createdAt: nowMs(),
    });
  },
});

export const updateRoleStatus = mutation({
  args: {
    id: v.id("roles"),
    status: roleStatus,
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const role = await ctx.db.get(args.id);
    if (!role || role.userId !== userId) throw new Error("Not found");

    const from = role.status as RoleStatus;
    const to = args.status as RoleStatus;
    if (from === to) return;

    await ctx.db.patch(args.id, { status: to });
    await insertStatusChangeActivity(ctx, {
      roleId: args.id,
      userId,
      from,
      to,
      title: role.title,
    });
  },
});

export const deleteRole = mutation({
  args: {
    id: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const role = await ctx.db.get(args.id);
    if (!role || role.userId !== userId) throw new Error("Not found");

    await ctx.db.delete(args.id);
  },
});
