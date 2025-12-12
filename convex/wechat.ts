"use node";

import { v } from "convex/values";
import { action, internalAction } from "./_generated/server";

// 获取微信 access_token (使用稳定版接口，无需 IP 白名单)
async function getAccessToken(appId: string, appSecret: string): Promise<string> {
  // 先尝试稳定版接口
  const stableResponse = await fetch(
    "https://api.weixin.qq.com/cgi-bin/stable_token",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "client_credential",
        appid: appId,
        secret: appSecret,
      }),
    }
  );
  const stableData = await stableResponse.json();
  
  if (!stableData.errcode && stableData.access_token) {
    return stableData.access_token;
  }
  
  // 如果稳定版失败，回退到普通接口
  const response = await fetch(
    `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${appSecret}`
  );
  const data = await response.json();
  
  if (data.errcode) {
    throw new Error(`WeChat API Error: ${data.errmsg}`);
  }
  
  return data.access_token;
}

// 上传图片到微信素材库
async function uploadImage(
  accessToken: string,
  imageUrl: string
): Promise<string> {
  // 先下载图片
  const imageResponse = await fetch(imageUrl);
  const imageBlob = await imageResponse.blob();
  
  const formData = new FormData();
  formData.append("media", imageBlob, "image.jpg");
  
  const response = await fetch(
    `https://api.weixin.qq.com/cgi-bin/media/uploadimg?access_token=${accessToken}`,
    {
      method: "POST",
      body: formData,
    }
  );
  
  const data = await response.json();
  
  if (data.errcode) {
    throw new Error(`WeChat Upload Error: ${data.errmsg}`);
  }
  
  return data.url;
}

// 将 Markdown 转换为微信富文本格式
function convertToWechatHtml(markdown: string): string {
  // 基础转换
  let html = markdown
    // 标题
    .replace(/^### (.+)$/gm, '<h3 style="font-size: 16px; font-weight: bold; margin: 20px 0 10px;">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="font-size: 18px; font-weight: bold; margin: 20px 0 10px;">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="font-size: 20px; font-weight: bold; margin: 20px 0 10px;">$1</h1>')
    // 粗体和斜体
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // 行内代码
    .replace(/`([^`]+)`/g, '<code style="background: #f4f4f4; padding: 2px 4px; border-radius: 3px; font-family: monospace;">$1</code>')
    // 引用
    .replace(/^> (.+)$/gm, '<blockquote style="border-left: 3px solid #ddd; padding-left: 10px; color: #666; margin: 10px 0;">$1</blockquote>')
    // 分割线
    .replace(/^---$/gm, '<hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">')
    // 链接
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color: #576b95;">$1</a>')
    // 段落
    .replace(/\n\n/g, '</p><p style="margin: 10px 0; line-height: 1.8;">')
    // 换行
    .replace(/\n/g, '<br>');

  return `<section style="font-size: 15px; color: #333; line-height: 1.8;"><p style="margin: 10px 0; line-height: 1.8;">${html}</p></section>`;
}

// 上传永久素材获取 media_id (封面图)
async function uploadThumbMaterial(accessToken: string, imageUrl: string): Promise<string> {
  // 下载图片
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error("无法下载封面图片");
  }
  const imageArrayBuffer = await imageResponse.arrayBuffer();
  const imageBuffer = Buffer.from(imageArrayBuffer);
  
  // 创建 multipart/form-data
  const boundary = "----WebKitFormBoundary" + Math.random().toString(36).substring(2);
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\n`),
    Buffer.from(`Content-Disposition: form-data; name="media"; filename="cover.jpg"\r\n`),
    Buffer.from(`Content-Type: image/jpeg\r\n\r\n`),
    imageBuffer,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);

  const response = await fetch(
    `https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${accessToken}&type=thumb`,
    {
      method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
      },
      body: body,
    }
  );

  const data = await response.json();
  
  if (data.errcode) {
    throw new Error(`上传封面失败: ${data.errmsg}`);
  }
  
  return data.media_id;
}

// 创建微信草稿
export const createDraft = action({
  args: {
    title: v.string(),
    content: v.string(),
    author: v.optional(v.string()),
    digest: v.optional(v.string()),
    thumbMediaId: v.optional(v.string()),
    coverImageUrl: v.optional(v.string()),
    appId: v.string(),
    appSecret: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const accessToken = await getAccessToken(args.appId, args.appSecret);
      
      // 转换内容格式
      const wechatContent = convertToWechatHtml(args.content);
      
      // 如果没有提供封面 media_id，需要先上传一个
      let thumbMediaId = args.thumbMediaId;
      if (!thumbMediaId && args.coverImageUrl) {
        try {
          thumbMediaId = await uploadThumbMaterial(accessToken, args.coverImageUrl);
        } catch (e) {
          console.error("上传封面失败:", e);
          return {
            success: false,
            error: `上传封面失败: ${e instanceof Error ? e.message : "未知错误"}`,
          };
        }
      }
      
      // 如果还是没有封面，返回错误
      if (!thumbMediaId) {
        return {
          success: false,
          error: "请提供封面图片（建议尺寸：900x383 像素）",
        };
      }
      
      // 创建草稿
      const response = await fetch(
        `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${accessToken}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            articles: [
              {
                title: args.title,
                author: args.author || "",
                digest: args.digest || args.content.slice(0, 120),
                content: wechatContent,
                thumb_media_id: thumbMediaId || "",
                need_open_comment: 0,
                only_fans_can_comment: 0,
              },
            ],
          }),
        }
      );
      
      const data = await response.json();
      
      if (data.errcode) {
        return {
          success: false,
          error: `微信 API 错误: ${data.errmsg}`,
        };
      }
      
      return {
        success: true,
        mediaId: data.media_id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "未知错误",
      };
    }
  },
});

// 获取草稿列表
export const getDraftList = action({
  args: {
    appId: v.string(),
    appSecret: v.string(),
    offset: v.optional(v.number()),
    count: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    try {
      const accessToken = await getAccessToken(args.appId, args.appSecret);
      
      const response = await fetch(
        `https://api.weixin.qq.com/cgi-bin/draft/batchget?access_token=${accessToken}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            offset: args.offset || 0,
            count: args.count || 20,
            no_content: 1,
          }),
        }
      );
      
      const data = await response.json();
      
      if (data.errcode) {
        return {
          success: false,
          error: `微信 API 错误: ${data.errmsg}`,
        };
      }
      
      return {
        success: true,
        total: data.total_count,
        items: data.item,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "未知错误",
      };
    }
  },
});
