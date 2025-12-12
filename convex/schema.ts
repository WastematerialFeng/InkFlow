import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // 用户表 (Clerk 同步)
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  }).index("by_clerkId", ["clerkId"]),

  // 文档表
  documents: defineTable({
    userId: v.id("users"),
    title: v.string(),
    content: v.optional(v.string()), // Tiptap JSON
    coverImage: v.optional(v.id("_storage")),
    status: v.union(
      v.literal("draft"),
      v.literal("polishing"),
      v.literal("finished"),
      v.literal("published")
    ),
    tags: v.optional(v.array(v.string())),
    parentId: v.optional(v.id("documents")),
    isArchived: v.boolean(),
    publishDate: v.optional(v.number()),
    wechatArticleId: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_status", ["userId", "status"])
    .index("by_parent", ["userId", "parentId"])
    .index("by_archived", ["userId", "isArchived"]),

  // 文档版本历史
  documentVersions: defineTable({
    documentId: v.id("documents"),
    content: v.string(),
    title: v.string(),
    createdAt: v.number(),
    versionNumber: v.number(),
  }).index("by_document", ["documentId", "createdAt"]),

  // 素材表
  assets: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("text"), v.literal("image"), v.literal("link")),
    content: v.string(),
    note: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    storageId: v.optional(v.id("_storage")),
    isArchived: v.boolean(),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),

  // 标签表
  tags: defineTable({
    userId: v.id("users"),
    name: v.string(),
    color: v.optional(v.string()),
  }).index("by_userId_name", ["userId", "name"]),

  // 设置表
  settings: defineTable({
    userId: v.id("users"),
    key: v.string(),
    value: v.any(),
  }).index("by_user_key", ["userId", "key"]),
});
