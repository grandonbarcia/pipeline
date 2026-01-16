import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

export const getActivityByUser = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const limit = args.limit ?? 100;
    return await ctx.db
      .query("activity")
      .withIndex("by_userId_createdAt", (q) => q.eq("userId", userId))
      .order("desc")
      .take(limit);
  },
});

export const getActivityForEntity = query({
  args: {
    entityType: v.string(),
    entityId: v.union(
      v.id("companies"),
      v.id("roles"),
      v.id("interviews"),
      v.id("tasks"),
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const limit = args.limit ?? 100;

    const rows = await ctx.db
      .query("activity")
      .withIndex("by_entity", (q) =>
        q.eq("entityType", args.entityType).eq("entityId", args.entityId),
      )
      .order("desc")
      .take(limit);

    return rows.filter((row) => row.userId === userId);
  },
});

export const addActivity = mutation({
  args: {
    type: v.union(
      v.literal("status_change"),
      v.literal("note_added"),
      v.literal("interview_scheduled"),
      v.literal("task_overdue"),
    ),
    entityType: v.string(),
    entityId: v.union(
      v.id("companies"),
      v.id("roles"),
      v.id("interviews"),
      v.id("tasks"),
    ),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await ctx.db.insert("activity", {
      ...args,
      userId,
      createdAt: nowMs(),
    });
  },
});
