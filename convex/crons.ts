import { cronJobs } from "convex/server";
import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { nowMs } from "./lib";
import { internal } from "./_generated/api";

const crons = cronJobs();

export const findOverdueTasks = query({
  args: { now: v.number() },
  handler: async (ctx, args) => {
    const overdue = await ctx.db
      .query("tasks")
      .filter((q) =>
        q.and(
          q.eq(q.field("completed"), false),
          q.lt(q.field("dueDate"), args.now),
        ),
      )
      .collect();
    return overdue;
  },
});

export const flagOverdueTasks = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = nowMs();
    const overdue = await ctx.db
      .query("tasks")
      .filter((q) =>
        q.and(q.eq(q.field("completed"), false), q.lt(q.field("dueDate"), now)),
      )
      .collect();

    // We "flag" overdue tasks by inserting an audit event.
    // This is intentionally best-effort and may create duplicates if tasks remain overdue.
    for (const task of overdue) {
      await ctx.db.insert("activity", {
        type: "task_overdue",
        entityType: "task",
        entityId: task._id,
        message: `Task overdue: ${task.title}`,
        userId: task.userId,
        createdAt: now,
      });
    }
  },
});

crons.interval(
  "flag overdue tasks",
  { minutes: 60 },
  internal.crons.flagOverdueTasks,
  {},
);

export default crons;
