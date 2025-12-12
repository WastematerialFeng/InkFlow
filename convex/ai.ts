"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";

export const chat = action({
  args: {
    prompt: v.string(),
    context: v.optional(v.string()),
    type: v.optional(v.union(
      v.literal("continue"),
      v.literal("improve"),
      v.literal("simplify"),
      v.literal("expand"),
      v.literal("translate"),
      v.literal("question")
    )),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      throw new Error("DEEPSEEK_API_KEY not configured");
    }

    const systemPrompts: Record<string, string> = {
      continue: "你是一个写作助手。请根据给定的上下文继续写作，保持风格一致，自然地延续内容。只输出续写的内容，不要重复已有内容。",
      improve: "你是一个写作助手。请改进给定的文本，使其更加流畅、准确、有表现力。保持原意不变，只输出改进后的文本。",
      simplify: "你是一个写作助手。请精简给定的文本，去除冗余，使其更加简洁明了。保持核心信息，只输出精简后的文本。",
      expand: "你是一个写作助手。请扩展给定的文本，添加更多细节、例子或解释，使内容更加丰富。只输出扩展后的文本。",
      translate: "你是一个翻译助手。如果文本是中文，请翻译成英文；如果是英文，请翻译成中文。只输出翻译结果。",
      question: "你是一个知识渊博的写作助手。请回答用户的问题，提供有帮助的建议和信息。",
    };

    const systemPrompt = args.type ? systemPrompts[args.type] : systemPrompts.question;
    
    let userMessage = args.prompt;
    if (args.context && args.type !== "question") {
      userMessage = `上下文：\n${args.context}\n\n请求：${args.prompt}`;
    }

    try {
      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`DeepSeek API error: ${error}`);
      }

      const data = await response.json();
      return {
        success: true,
        content: data.choices[0]?.message?.content || "",
      };
    } catch (error) {
      console.error("AI chat error:", error);
      return {
        success: false,
        content: "",
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});
