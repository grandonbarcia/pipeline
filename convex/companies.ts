import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

export const getCompaniesByUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("companies")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const getCompanyById = query({
  args: {
    id: v.optional(v.id("companies")),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    if (!args.id) return null;
    const company = await ctx.db.get(args.id);
    if (!company || company.userId !== userId) return null;
    return company;
  },
});

export const createCompany = mutation({
  args: {
    name: v.string(),
    website: v.string(),
    industry: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db.insert("companies", {
      ...args,
      userId,
      createdAt: nowMs(),
    });
  },
});

export const updateCompany = mutation({
  args: {
    id: v.id("companies"),
    name: v.optional(v.string()),
    website: v.optional(v.string()),
    industry: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const company = await ctx.db.get(args.id);
    if (!company || company.userId !== userId) throw new Error("Not found");

    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name } : {}),
      ...(args.website !== undefined ? { website: args.website } : {}),
      ...(args.industry !== undefined ? { industry: args.industry } : {}),
    });
  },
});

export const deleteCompany = mutation({
  args: {
    id: v.id("companies"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const company = await ctx.db.get(args.id);
    if (!company || company.userId !== userId) throw new Error("Not found");

    await ctx.db.delete(args.id);
  },
});
