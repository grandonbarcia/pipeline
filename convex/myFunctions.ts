import { query } from "./_generated/server";
import { requireUserId } from "./lib";

export const getViewer = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await ctx.db.get(userId);
    return {
      userId,
      email: user?.email ?? null,
    };
  },
});
