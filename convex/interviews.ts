import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

export const getInterviewsByRole = query({
  args: {
    roleId: v.id("roles"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("interviews")
      .withIndex("by_userId_roleId", (q) =>
        q.eq("userId", userId).eq("roleId", args.roleId),
      )
      .order("desc")
      .collect();
  },
});

export const createInterview = mutation({
  args: {
    roleId: v.id("roles"),
    stage: v.string(),
    date: v.number(),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const role = await ctx.db.get(args.roleId);
    if (!role || role.userId !== userId) throw new Error("Not found");

    const id = await ctx.db.insert("interviews", { ...args, userId });

    await ctx.db.insert("activity", {
      type: "interview_scheduled",
      entityType: "role",
      entityId: args.roleId,
      message: `Interview scheduled (${args.stage}) for role \"${role.title}\"`,
      userId,
      createdAt: nowMs(),
    });

    return id;
  },
});

export const deleteInterview = mutation({
  args: {
    id: v.id("interviews"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const interview = await ctx.db.get(args.id);
    if (!interview || interview.userId !== userId) throw new Error("Not found");
    await ctx.db.delete(args.id);
  },
});
