Project Name: InkFlow (Personal Content Factory)
1. 产品愿景 (Product Vision)
我们要构建一个基于 Next.js 和 Convex 的个人内容生产系统 (CMS)。

核心理念： 这是一个“属于我的”数字书房。首要目标是提供极致的、类似于 Notion 的写作体验，用于沉淀个人思考和文章。

次要目标： 将沉淀好的内容，通过 API 极其方便地分发到微信公众号等外部平台。

风格定义： 极简、苹果 (Apple) 设计美学、Bento Grid (便当盒) 布局、高交互感（Glassmorphism, Smooth Transitions）。

2. 技术栈 (Tech Stack)
Frontend Framework: Next.js 14+ (App Router)

Backend & Database: Convex (Realtime database, Backend-as-a-Service)

Styling: Tailwind CSS + shadcn/ui (必须使用，保证UI高级感)

Iconography: Lucide React

Editor Engine: Novel (或 Tiptap) - 关键组件，用于实现 Notion 风格的 Slash 命令、Markdown 支持和拖拽块体验。

State Management: Convex React Query (内置)

3. 功能模块详解 (Functional Requirements)
模块一：灵感素材库 (Asset & Idea Hub)
用户故事： 我需要一个地方随时丢入碎片化的想法、金句、参考链接或图片，作为写作的“原料”。

功能点：

快速记录卡片： 只有简单的标题和备注。

标签系统 (Tags)： 给素材打标签（如：#AI, #哲学, #写作技巧）。

侧边栏联动： 在写作页面，这个素材库应该能以“侧边栏”或“抽屉”形式打开，方便我在写作时拖拽或复制内容。

模块二：沉浸式编辑器 (The Core Writer)
用户故事： 我需要一个干净、无干扰的写作环境，支持 Markdown，体验接近 Notion。

核心功能：

所见即所得 (WYSIWYG)： 支持 Markdown 快捷键（# 变标题, - 变列表）。

Slash Command (/)： 输入 / 唤起菜单，插入图片、标题、引用、代码块等。

自动保存： 利用 Convex 的实时特性，实现毫秒级自动云端保存。

元数据区 (Frontmatter UI)： 文章顶部要有封面图、标题、关联的素材标签、创建时间。

模块三：内容管理与流转 (Content Management)
状态流转 (Workflow)：

Draft (草稿 - 只有自己看)

Polishing (润色中 - 可能在用 AI 辅助)

Finished (定稿 - 归档在本地，随时可发)

Published (已发布 - 已推送到公众号)

视图：

看板视图 (Kanban)： 类似 Trello，按状态拖拽文章。

列表视图 (Table)： 传统的 CMS 列表，显示详细信息。

模块四：发布控制台 (Publishing Center)
功能点：

微信公众号预览： 在编辑器中提供一个“微信样式预览”模式（模拟手机端渲染）。

一键发布： 点击发布按钮，调用后端 Convex Action -> 触发微信 API。

发布日历 (Calendar)： 可视化展示哪天发布了什么内容。

API 配置页： 一个设置页面，用于输入 WeChat AppID 和 AppSecret (存入 Convex 环境变量或数据库配置表)。

4. 数据库设计 (Convex Schema Design)
请基于以下 Schema 进行开发：

TypeScript

// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // 1. 文章表 (核心)
  documents: defineTable({
    title: v.string(),
    content: v.optional(v.string()), // 存储 JSON 格式的富文本或 Markdown 字符串
    coverImage: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("polishing"),
      v.literal("finished"),
      v.literal("published")
    ),
    tags: v.optional(v.array(v.string())),
    publishDate: v.optional(v.number()), // 只有发布后才有值
    wechatArticleId: v.optional(v.string()), // 关联公众号的 media_id
  })
  .index("by_status", ["status"])
  .index("by_publishDate", ["publishDate"]), // 用于日历视图

  // 2. 素材/灵感表
  assets: defineTable({
    type: v.union(v.literal("text"), v.literal("image"), v.literal("link")),
    content: v.string(),
    note: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    isArchived: v.boolean(),
  }),

  // 3. 设置表 (单例模式，存储 API Key 等)
  settings: defineTable({
    key: v.string(), // e.g., "wechat_config"
    value: v.any(),
  }).index("by_key", ["key"]),
});
5. UI/UX 布局指令 (Layout & Design)
Global Layout: 左侧固定侧边栏 (Sidebar)，右侧主内容区。

Sidebar:

顶部：UserInfo (头像 + 昵称)

导航：Dashboard, All Documents (列表), Ideas (素材), Calendar, Settings。

底部：Trash (回收站)。

风格： 宽度 250px，背景色 bg-zinc-50/50 (浅灰半透明)，边框 border-r。

Editor UI:

居中布局，最大宽度 max-w-3xl。

标题字体巨大 (text-4xl, font-bold)。

正文部分字体 text-lg，行高宽松。

Calendar UI:

参考 GitHub Contribution 图或 Apple Calendar，不仅显示发布，也要显示“写作活跃度”（根据创建/编辑时间）。