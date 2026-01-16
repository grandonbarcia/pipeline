import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

export const getTasksByUser = query({
  args: {
    includeCompleted: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const includeCompleted = args.includeCompleted ?? false;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return includeCompleted ? tasks : tasks.filter((t) => !t.completed);
  },
});

export const createTask = mutation({
  args: {
    title: v.string(),
    dueDate: v.number(),
    roleId: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const role = await ctx.db.get(args.roleId);
    if (!role || role.userId !== userId) throw new Error("Not found");

    const id = await ctx.db.insert("tasks", {
      title: args.title,
      dueDate: args.dueDate,
      roleId: args.roleId,
      completed: false,
      userId,
    });

    await ctx.db.insert("activity", {
      type: "note_added",
      entityType: "role",
      entityId: args.roleId,
      message: `Task created: ${args.title}`,
      userId,
      createdAt: nowMs(),
    });

    return id;
  },
});

export const setTaskCompleted = mutation({
  args: {
    id: v.id("tasks"),
    completed: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const task = await ctx.db.get(args.id);
    if (!task || task.userId !== userId) throw new Error("Not found");
    await ctx.db.patch(args.id, { completed: args.completed });
  },
});

export const deleteTask = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const task = await ctx.db.get(args.id);
    if (!task || task.userId !== userId) throw new Error("Not found");
    await ctx.db.delete(args.id);
  },
});

export const getOverdueTasksByUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const now = Date.now();
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_userId_dueDate", (q) => q.eq("userId", userId))
      .collect();

    return tasks.filter((t) => !t.completed && t.dueDate < now);
  },
});

export const getTasksByRole = query({
  args: {
    roleId: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("tasks")
      .withIndex("by_userId_roleId", (q) =>
        q.eq("userId", userId).eq("roleId", args.roleId),
      )
      .order("desc")
      .collect();
  },
});
