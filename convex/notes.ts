import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

const entityType = v.union(
  v.literal("company"),
  v.literal("role"),
  v.literal("interview"),
);

const entityId = v.union(v.id("companies"), v.id("roles"), v.id("interviews"));

export const getNotesForEntity = query({
  args: {
    entityType,
    entityId,
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("notes")
      .withIndex("by_userId_entity", (q) =>
        q
          .eq("userId", userId)
          .eq("entityType", args.entityType)
          .eq("entityId", args.entityId),
      )
      .order("desc")
      .collect();
  },
});

export const createNote = mutation({
  args: {
    entityType,
    entityId,
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const id = await ctx.db.insert("notes", {
      entityType: args.entityType,
      entityId: args.entityId,
      body: args.body,
      userId,
      updatedAt: nowMs(),
    });

    await ctx.db.insert("activity", {
      type: "note_added",
      entityType: args.entityType,
      entityId: args.entityId,
      message: `Note added on ${args.entityType}`,
      userId,
      createdAt: nowMs(),
    });

    return id;
  },
});

export const updateNote = mutation({
  args: {
    id: v.id("notes"),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const note = await ctx.db.get(args.id);
    if (!note || note.userId !== userId) throw new Error("Not found");
    await ctx.db.patch(args.id, { body: args.body, updatedAt: nowMs() });
  },
});

export const deleteNote = mutation({
  args: {
    id: v.id("notes"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const note = await ctx.db.get(args.id);
    if (!note || note.userId !== userId) throw new Error("Not found");
    await ctx.db.delete(args.id);
  },
});
