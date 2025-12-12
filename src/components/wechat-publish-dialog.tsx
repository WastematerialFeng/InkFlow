"use client";

import { useState, useEffect } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Send, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Settings,
  ExternalLink
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CoverImageUpload } from "./cover-image-upload";

interface WechatPublishDialogProps {
  title: string;
  content: string;
}

export function WechatPublishDialog({ title, content }: WechatPublishDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [author, setAuthor] = useState("");
  const [digest, setDigest] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [appId, setAppId] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showConfig, setShowConfig] = useState(false);

  const createDraft = useAction(api.wechat.createDraft);
  const wechatConfig = useQuery(api.settings.getWechatConfig);

  // 自动加载已保存的配置
  useEffect(() => {
    if (wechatConfig) {
      setAppId(wechatConfig.appId || "");
      setAppSecret(wechatConfig.appSecret || "");
    }
  }, [wechatConfig]);

  // 将 JSON 内容转换为 Markdown
  const convertToMarkdown = (jsonContent: string): string => {
    try {
      const doc = JSON.parse(jsonContent);
      return convertNodeToMarkdown(doc);
    } catch {
      return jsonContent;
    }
  };

  const convertNodeToMarkdown = (node: any): string => {
    if (!node) return "";

    if (node.type === "doc") {
      return (node.content || []).map(convertNodeToMarkdown).join("\n\n");
    }

    if (node.type === "paragraph") {
      return (node.content || []).map(convertNodeToMarkdown).join("");
    }

    if (node.type === "text") {
      let text = node.text || "";
      if (node.marks) {
        for (const mark of node.marks) {
          if (mark.type === "bold") text = `**${text}**`;
          if (mark.type === "italic") text = `*${text}*`;
          if (mark.type === "code") text = `\`${text}\``;
        }
      }
      return text;
    }

    if (node.type === "heading") {
      const level = node.attrs?.level || 1;
      const prefix = "#".repeat(level);
      const content = (node.content || []).map(convertNodeToMarkdown).join("");
      return `${prefix} ${content}`;
    }

    if (node.type === "bulletList") {
      return (node.content || [])
        .map((item: any) => `- ${convertNodeToMarkdown(item)}`)
        .join("\n");
    }

    if (node.type === "orderedList") {
      return (node.content || [])
        .map((item: any, i: number) => `${i + 1}. ${convertNodeToMarkdown(item)}`)
        .join("\n");
    }

    if (node.type === "listItem") {
      return (node.content || []).map(convertNodeToMarkdown).join("");
    }

    if (node.type === "blockquote") {
      const content = (node.content || []).map(convertNodeToMarkdown).join("\n");
      return content.split("\n").map((line: string) => `> ${line}`).join("\n");
    }

    if (node.type === "codeBlock") {
      const code = (node.content || []).map(convertNodeToMarkdown).join("");
      return `\`\`\`\n${code}\n\`\`\``;
    }

    return (node.content || []).map(convertNodeToMarkdown).join("");
  };

  const handlePublish = async () => {
    if (!appId || !appSecret) {
      setResult({ success: false, message: "请先配置微信公众号 AppID 和 AppSecret" });
      setShowConfig(true);
      return;
    }

    if (!coverUrl) {
      setResult({ success: false, message: "请提供封面图片链接（建议尺寸：900x383 像素）" });
      return;
    }

    setIsPublishing(true);
    setResult(null);

    try {
      const markdown = convertToMarkdown(content);
      const res = await createDraft({
        title,
        content: markdown,
        author: author || undefined,
        digest: digest || undefined,
        coverImageUrl: coverUrl,
        appId,
        appSecret,
      });

      if (res.success) {
        setResult({ 
          success: true, 
          message: `草稿创建成功！Media ID: ${res.mediaId}` 
        });
      } else {
        setResult({ success: false, message: res.error || "发布失败" });
      }
    } catch (error) {
      setResult({ 
        success: false, 
        message: error instanceof Error ? error.message : "发布失败" 
      });
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 active:scale-95 transition-transform"
        >
          <Send className="h-4 w-4" />
          发布到公众号
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            发布到微信公众号草稿箱
          </DialogTitle>
          <DialogDescription>
            将文章发布到微信公众号草稿箱，之后可以在公众号后台编辑和发布
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* 文章信息 */}
          <div className="space-y-3">
            <div>
              <Label>文章标题</Label>
              <Input value={title} disabled className="mt-1.5 bg-muted" />
            </div>
            <div>
              <Label>作者（可选）</Label>
              <Input 
                value={author} 
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="输入作者名称"
                className="mt-1.5"
              />
            </div>
            <CoverImageUpload value={coverUrl} onChange={setCoverUrl} />
            <div>
              <Label>摘要（可选）</Label>
              <Textarea 
                value={digest} 
                onChange={(e) => setDigest(e.target.value)}
                placeholder="输入文章摘要，不超过 120 字"
                className="mt-1.5 resize-none"
                rows={2}
              />
            </div>
          </div>

          {/* 配置区域 */}
          <div className="border rounded-lg p-3 bg-muted/30">
            <button
              className="flex items-center justify-between w-full text-sm"
              onClick={() => setShowConfig(!showConfig)}
            >
              <span className="flex items-center gap-2 font-medium">
                <Settings className="h-4 w-4" />
                公众号配置
              </span>
              <span className="text-muted-foreground text-xs">
                {showConfig ? "收起" : "展开"}
              </span>
            </button>
            
            {showConfig && (
              <div className="mt-3 space-y-3">
                <div>
                  <Label className="text-xs">AppID</Label>
                  <Input 
                    value={appId} 
                    onChange={(e) => setAppId(e.target.value)}
                    placeholder="微信公众号 AppID"
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">AppSecret</Label>
                  <Input 
                    type="password"
                    value={appSecret} 
                    onChange={(e) => setAppSecret(e.target.value)}
                    placeholder="微信公众号 AppSecret"
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <a 
                  href="https://mp.weixin.qq.com/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  前往微信公众平台获取
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* 结果提示 */}
          {result && (
            <div className={cn(
              "flex items-start gap-2 p-3 rounded-lg text-sm",
              result.success 
                ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
            )}>
              {result.success ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0" />
              )}
              <span>{result.message}</span>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="active:scale-95 transition-transform"
            >
              取消
            </Button>
            <Button
              onClick={handlePublish}
              disabled={isPublishing}
              className="gap-2 active:scale-95 transition-transform"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  发布中...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  发布到草稿箱
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
