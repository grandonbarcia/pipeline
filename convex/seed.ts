import { mutation } from "./_generated/server";
import { nowMs, requireUserId } from "./lib";

export const seedDemoData = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);

    const existingCompanies = await ctx.db
      .query("companies")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .take(1);

    if (existingCompanies.length > 0) {
      return { skipped: true };
    }

    const createdAt = nowMs();

    const c1 = await ctx.db.insert("companies", {
      name: "Acme AI",
      website: "https://acme.example",
      industry: "AI",
      userId,
      createdAt,
    });
    const c2 = await ctx.db.insert("companies", {
      name: "Northwind Labs",
      website: "https://northwind.example",
      industry: "SaaS",
      userId,
      createdAt,
    });
    const c3 = await ctx.db.insert("companies", {
      name: "Globex",
      website: "https://globex.example",
      industry: "Fintech",
      userId,
      createdAt,
    });

    const r1 = await ctx.db.insert("roles", {
      title: "Frontend Engineer",
      companyId: c1,
      status: "screen",
      salary: 165000,
      link: "https://acme.example/jobs/frontend",
      userId,
      createdAt,
    });
    const r2 = await ctx.db.insert("roles", {
      title: "Fullstack Engineer",
      companyId: c1,
      status: "applied",
      salary: 180000,
      link: "https://acme.example/jobs/fullstack",
      userId,
      createdAt,
    });
    const r3 = await ctx.db.insert("roles", {
      title: "Product Engineer",
      companyId: c2,
      status: "onsite",
      salary: 175000,
      link: "https://northwind.example/careers/product-engineer",
      userId,
      createdAt,
    });
    const r4 = await ctx.db.insert("roles", {
      title: "Staff Engineer",
      companyId: c2,
      status: "offer",
      salary: 220000,
      link: "https://northwind.example/careers/staff",
      userId,
      createdAt,
    });
    const r5 = await ctx.db.insert("roles", {
      title: "Backend Engineer",
      companyId: c3,
      status: "rejected",
      salary: 170000,
      link: "https://globex.example/jobs/backend",
      userId,
      createdAt,
    });
    const r6 = await ctx.db.insert("roles", {
      title: "Engineering Manager",
      companyId: c3,
      status: "screen",
      salary: 210000,
      link: "https://globex.example/jobs/em",
      userId,
      createdAt,
    });

    await ctx.db.insert("contacts", {
      name: "Taylor Reed",
      email: "taylor@acme.example",
      role: "Recruiter",
      companyId: c1,
      userId,
    });
    await ctx.db.insert("contacts", {
      name: "Jordan Kim",
      email: "jordan@northwind.example",
      role: "Hiring Manager",
      companyId: c2,
      userId,
    });
    await ctx.db.insert("contacts", {
      name: "Sam Patel",
      email: "sam@globex.example",
      role: "Recruiter",
      companyId: c3,
      userId,
    });
    await ctx.db.insert("contacts", {
      name: "Alex Chen",
      email: "alex@acme.example",
      role: "Engineer",
      companyId: c1,
      userId,
    });
    await ctx.db.insert("contacts", {
      name: "Morgan Lee",
      email: "morgan@northwind.example",
      role: "Engineer",
      companyId: c2,
      userId,
    });

    const i1 = await ctx.db.insert("interviews", {
      roleId: r1,
      stage: "Recruiter screen",
      date: createdAt + 2 * 24 * 60 * 60 * 1000,
      notes: "Focus on product surface area and collaboration.",
      userId,
    });
    const i2 = await ctx.db.insert("interviews", {
      roleId: r3,
      stage: "Onsite loop",
      date: createdAt + 5 * 24 * 60 * 60 * 1000,
      notes: "System design + frontend performance deep dive.",
      userId,
    });
    const i3 = await ctx.db.insert("interviews", {
      roleId: r4,
      stage: "Offer call",
      date: createdAt + 1 * 24 * 60 * 60 * 1000,
      notes: "Clarify leveling + equity refreshers.",
      userId,
    });
    const i4 = await ctx.db.insert("interviews", {
      roleId: r6,
      stage: "Hiring manager screen",
      date: createdAt + 3 * 24 * 60 * 60 * 1000,
      notes: "Prep leadership stories and execution examples.",
      userId,
    });

    await ctx.db.insert("notes", {
      entityType: "company",
      entityId: c1,
      body: "Strong product + fast iteration. Ask about roadmap.",
      userId,
      updatedAt: createdAt,
    });
    await ctx.db.insert("notes", {
      entityType: "role",
      entityId: r3,
      body: "Highlight prior SaaS scaling work; bring metrics.",
      userId,
      updatedAt: createdAt,
    });

    // 6 activity events
    await ctx.db.insert("activity", {
      type: "status_change",
      entityType: "role",
      entityId: r1,
      message: 'Role "Frontend Engineer" moved from applied → screen',
      userId,
      createdAt,
    });
    await ctx.db.insert("activity", {
      type: "interview_scheduled",
      entityType: "role",
      entityId: r1,
      message:
        'Interview scheduled (Recruiter screen) for role "Frontend Engineer"',
      userId,
      createdAt,
    });
    await ctx.db.insert("activity", {
      type: "interview_scheduled",
      entityType: "role",
      entityId: r3,
      message: 'Interview scheduled (Onsite loop) for role "Product Engineer"',
      userId,
      createdAt,
    });
    await ctx.db.insert("activity", {
      type: "note_added",
      entityType: "company",
      entityId: c1,
      message: "Note added on company",
      userId,
      createdAt,
    });
    await ctx.db.insert("activity", {
      type: "status_change",
      entityType: "role",
      entityId: r4,
      message: 'Role "Staff Engineer" moved from onsite → offer',
      userId,
      createdAt,
    });
    await ctx.db.insert("activity", {
      type: "interview_scheduled",
      entityType: "role",
      entityId: r4,
      message: 'Interview scheduled (Offer call) for role "Staff Engineer"',
      userId,
      createdAt,
    });

    // a few tasks
    await ctx.db.insert("tasks", {
      title: "Send thank-you email",
      dueDate: createdAt + 24 * 60 * 60 * 1000,
      roleId: r1,
      completed: false,
      userId,
    });
    await ctx.db.insert("tasks", {
      title: "Prep onsite stories",
      dueDate: createdAt + 4 * 24 * 60 * 60 * 1000,
      roleId: r3,
      completed: false,
      userId,
    });

    return {
      skipped: false,
      companies: [c1, c2, c3],
      roles: [r1, r2, r3, r4, r5, r6],
      interviews: [i1, i2, i3, i4],
    };
  },
});
