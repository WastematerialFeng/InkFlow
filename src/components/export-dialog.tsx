"use client";

import { useState } from "react";
import { useTranslation } from "@/i18n/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Download, FileText, FileCode, FileImage, Loader2 } from "lucide-react";

interface ExportDialogProps {
  title: string;
  content: string;
}

export function ExportDialog({ title, content }: ExportDialogProps) {
  const { t } = useTranslation();
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<string | null>(null);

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
          if (mark.type === "strike") text = `~~${text}~~`;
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
      return content
        .split("\n")
        .map((line: string) => `> ${line}`)
        .join("\n");
    }

    if (node.type === "codeBlock") {
      const lang = node.attrs?.language || "";
      const code = (node.content || []).map(convertNodeToMarkdown).join("");
      return `\`\`\`${lang}\n${code}\n\`\`\``;
    }

    if (node.type === "horizontalRule") {
      return "---";
    }

    if (node.type === "image") {
      return `![${node.attrs?.alt || ""}](${node.attrs?.src || ""})`;
    }

    if (node.type === "taskList") {
      return (node.content || []).map(convertNodeToMarkdown).join("\n");
    }

    if (node.type === "taskItem") {
      const checked = node.attrs?.checked ? "x" : " ";
      const content = (node.content || []).map(convertNodeToMarkdown).join("");
      return `- [${checked}] ${content}`;
    }

    return (node.content || []).map(convertNodeToMarkdown).join("");
  };

  const convertToHtml = (jsonContent: string): string => {
    try {
      const doc = JSON.parse(jsonContent);
      return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
    h1, h2, h3 { margin-top: 1.5em; }
    code { background: #f4f4f4; padding: 0.2em 0.4em; border-radius: 3px; }
    pre { background: #1e1e1e; color: #d4d4d4; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 1rem; color: #666; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  ${convertNodeToHtml(doc)}
</body>
</html>`;
    } catch {
      return `<html><body><pre>${jsonContent}</pre></body></html>`;
    }
  };

  const convertNodeToHtml = (node: any): string => {
    if (!node) return "";

    if (node.type === "doc") {
      return (node.content || []).map(convertNodeToHtml).join("");
    }

    if (node.type === "paragraph") {
      const content = (node.content || []).map(convertNodeToHtml).join("");
      return `<p>${content}</p>`;
    }

    if (node.type === "text") {
      let text = node.text || "";
      text = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      if (node.marks) {
        for (const mark of node.marks) {
          if (mark.type === "bold") text = `<strong>${text}</strong>`;
          if (mark.type === "italic") text = `<em>${text}</em>`;
          if (mark.type === "code") text = `<code>${text}</code>`;
          if (mark.type === "strike") text = `<del>${text}</del>`;
        }
      }
      return text;
    }

    if (node.type === "heading") {
      const level = node.attrs?.level || 1;
      const content = (node.content || []).map(convertNodeToHtml).join("");
      return `<h${level}>${content}</h${level}>`;
    }

    if (node.type === "bulletList") {
      return `<ul>${(node.content || []).map(convertNodeToHtml).join("")}</ul>`;
    }

    if (node.type === "orderedList") {
      return `<ol>${(node.content || []).map(convertNodeToHtml).join("")}</ol>`;
    }

    if (node.type === "listItem") {
      return `<li>${(node.content || []).map(convertNodeToHtml).join("")}</li>`;
    }

    if (node.type === "blockquote") {
      return `<blockquote>${(node.content || []).map(convertNodeToHtml).join("")}</blockquote>`;
    }

    if (node.type === "codeBlock") {
      const code = (node.content || []).map(convertNodeToHtml).join("");
      return `<pre><code>${code}</code></pre>`;
    }

    if (node.type === "horizontalRule") {
      return "<hr>";
    }

    if (node.type === "image") {
      return `<img src="${node.attrs?.src || ""}" alt="${node.attrs?.alt || ""}">`;
    }

    return (node.content || []).map(convertNodeToHtml).join("");
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExport = async (type: "markdown" | "html" | "pdf" | "text") => {
    setIsExporting(true);
    setExportType(type);

    try {
      const safeTitle = title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, "_");

      switch (type) {
        case "markdown": {
          const md = convertToMarkdown(content);
          downloadFile(md, `${safeTitle}.md`, "text/markdown");
          break;
        }
        case "html": {
          const html = convertToHtml(content);
          downloadFile(html, `${safeTitle}.html`, "text/html");
          break;
        }
        case "pdf": {
          const html = convertToHtml(content);
          const { default: html2pdf } = await import("html2pdf.js");
          const container = document.createElement("div");
          container.innerHTML = html;
          container.style.padding = "20px";
          document.body.appendChild(container);
          
          await html2pdf()
            .set({
              margin: 10,
              filename: `${safeTitle}.pdf`,
              html2canvas: { scale: 2 },
              jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            })
            .from(container)
            .save();
          
          document.body.removeChild(container);
          break;
        }
        case "text": {
          const text = convertToMarkdown(content).replace(/[#*`~>\-\[\]]/g, "");
          downloadFile(text, `${safeTitle}.txt`, "text/plain");
          break;
        }
      }
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const exportOptions = [
    { type: "markdown" as const, icon: FileCode, label: "Markdown (.md)" },
    { type: "html" as const, icon: FileText, label: "HTML (.html)" },
    { type: "pdf" as const, icon: FileImage, label: "PDF (.pdf)" },
    { type: "text" as const, icon: FileText, label: "纯文本 (.txt)" },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="h-4 w-4" />
          导出
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>导出文档</DialogTitle>
        </DialogHeader>
        <div className="grid gap-2 pt-4">
          {exportOptions.map((option) => (
            <Button
              key={option.type}
              variant="outline"
              className="justify-start gap-3 h-12"
              onClick={() => handleExport(option.type)}
              disabled={isExporting}
            >
              {isExporting && exportType === option.type ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <option.icon className="h-5 w-5" />
              )}
              {option.label}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
