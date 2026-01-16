import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUserId } from "./lib";

export const getContactsByCompany = query({
  args: {
    companyId: v.id("companies"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query("contacts")
      .withIndex("by_userId_companyId", (q) =>
        q.eq("userId", userId).eq("companyId", args.companyId),
      )
      .order("desc")
      .collect();
  },
});

export const createContact = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    role: v.string(),
    companyId: v.id("companies"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const company = await ctx.db.get(args.companyId);
    if (!company || company.userId !== userId) throw new Error("Not found");

    return await ctx.db.insert("contacts", {
      ...args,
      userId,
    });
  },
});

export const deleteContact = mutation({
  args: {
    id: v.id("contacts"),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const contact = await ctx.db.get(args.id);
    if (!contact || contact.userId !== userId) throw new Error("Not found");
    await ctx.db.delete(args.id);
  },
});
