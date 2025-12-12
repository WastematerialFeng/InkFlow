import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const document = await ctx.db.get(args.documentId);
    if (!document) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || document.userId !== user._id) return [];

    const versions = await ctx.db
      .query("documentVersions")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .collect();

    return versions.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const create = mutation({
  args: {
    documentId: v.id("documents"),
    content: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const document = await ctx.db.get(args.documentId);
    if (!document) throw new Error("Document not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || document.userId !== user._id) {
      throw new Error("Unauthorized");
    }

    // 获取当前版本号
    const existingVersions = await ctx.db
      .query("documentVersions")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .collect();

    const versionNumber = existingVersions.length + 1;

    // 限制最多 50 个版本
    if (existingVersions.length >= 50) {
      const oldestVersion = existingVersions.sort((a, b) => a.createdAt - b.createdAt)[0];
      await ctx.db.delete(oldestVersion._id);
    }

    return await ctx.db.insert("documentVersions", {
      documentId: args.documentId,
      content: args.content,
      title: args.title,
      createdAt: Date.now(),
      versionNumber,
    });
  },
});

export const restore = mutation({
  args: { versionId: v.id("documentVersions") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const version = await ctx.db.get(args.versionId);
    if (!version) throw new Error("Version not found");

    const document = await ctx.db.get(version.documentId);
    if (!document) throw new Error("Document not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || document.userId !== user._id) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(version.documentId, {
      content: version.content,
      title: version.title,
      updatedAt: Date.now(),
    });

    return version.documentId;
  },
});
