import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

// The schema is normally optional, but Convex Auth
// requires indexes defined on `authTables`.
// The schema provides more precise TypeScript types.
export default defineSchema({
  ...authTables,

  companies: defineTable({
    name: v.string(),
    website: v.string(),
    industry: v.string(),
    userId: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_name", ["userId", "name"]),

  roles: defineTable({
    title: v.string(),
    companyId: v.id("companies"),
    status: v.union(
      v.literal("applied"),
      v.literal("screen"),
      v.literal("onsite"),
      v.literal("offer"),
      v.literal("rejected"),
    ),
    salary: v.number(),
    link: v.string(),
    userId: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_companyId", ["companyId"])
    .index("by_userId_companyId", ["userId", "companyId"])
    .index("by_userId_status", ["userId", "status"]),

  contacts: defineTable({
    name: v.string(),
    email: v.string(),
    role: v.string(),
    companyId: v.id("companies"),
    userId: v.id("users"),
  })
    .index("by_userId", ["userId"])
    .index("by_companyId", ["companyId"])
    .index("by_userId_companyId", ["userId", "companyId"]),

  interviews: defineTable({
    roleId: v.id("roles"),
    stage: v.string(),
    date: v.number(),
    notes: v.string(),
    userId: v.id("users"),
  })
    .index("by_userId", ["userId"])
    .index("by_roleId", ["roleId"])
    .index("by_userId_roleId", ["userId", "roleId"])
    .index("by_userId_date", ["userId", "date"]),

  notes: defineTable({
    entityType: v.union(
      v.literal("company"),
      v.literal("role"),
      v.literal("interview"),
    ),
    entityId: v.union(v.id("companies"), v.id("roles"), v.id("interviews")),
    body: v.string(),
    userId: v.id("users"),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_entity", ["userId", "entityType", "entityId"])
    .index("by_userId_updatedAt", ["userId", "updatedAt"]),

  activity: defineTable({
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
    userId: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_createdAt", ["userId", "createdAt"])
    .index("by_entity", ["entityType", "entityId", "createdAt"]),

  tasks: defineTable({
    title: v.string(),
    dueDate: v.number(),
    roleId: v.id("roles"),
    completed: v.boolean(),
    userId: v.id("users"),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_dueDate", ["userId", "dueDate"])
    .index("by_roleId", ["roleId"])
    .index("by_userId_roleId", ["userId", "roleId"]),
});
