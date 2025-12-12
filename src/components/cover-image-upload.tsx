"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Upload, 
  Link, 
  X, 
  Loader2, 
  ImageIcon,
  Clipboard,
  CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CoverImageUploadProps {
  value: string;
  onChange: (url: string) => void;
}

export function CoverImageUpload({ value, onChange }: CoverImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);

  // 上传文件到 Convex
  const uploadFile = async (file: File): Promise<string> => {
    if (!file.type.startsWith("image/")) {
      throw new Error("请选择图片文件");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("图片大小不能超过 5MB");
    }

    // 获取上传 URL
    const uploadUrl = await generateUploadUrl();

    // 上传文件
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });

    if (!response.ok) {
      throw new Error("上传失败");
    }

    const { storageId } = await response.json();
    
    // 构造 Convex 文件 URL
    // Convex 存储的文件可以通过特定格式访问
    const convexUrl = `${process.env.NEXT_PUBLIC_CONVEX_URL?.replace('.cloud', '.site')}/api/storage/${storageId}`;
    
    return convexUrl;
  };

  // 处理文件上传
  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setError(null);
    setUploadSuccess(false);

    try {
      const url = await uploadFile(file);
      onChange(url);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setIsUploading(false);
    }
  };

  // 拖拽处理
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  }, []);

  // 粘贴处理
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            handleFileUpload(file);
          }
          break;
        }
      }
    };

    // 只在这个组件区域监听粘贴
    const dropZone = dropZoneRef.current;
    if (dropZone) {
      dropZone.addEventListener("paste", handlePaste as any);
      return () => dropZone.removeEventListener("paste", handlePaste as any);
    }
  }, []);

  // URL 输入处理
  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setUrlInput("");
    }
  };

  // 清除图片
  const handleClear = () => {
    onChange("");
    setError(null);
  };

  return (
    <div className="space-y-2">
      <Label>
        封面图片 <span className="text-destructive">*</span>
      </Label>
      
      {value ? (
        // 已有图片预览
        <div className="relative rounded-lg overflow-hidden border bg-muted">
          <img
            src={value}
            alt="封面预览"
            className="w-full h-32 object-cover"
            onError={() => setError("图片加载失败，请检查链接")}
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClear}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              移除
            </Button>
          </div>
          {uploadSuccess && (
            <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              上传成功
            </div>
          )}
        </div>
      ) : (
        // 上传区域
        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-9">
            <TabsTrigger value="upload" className="text-xs gap-1">
              <Upload className="h-3 w-3" />
              上传图片
            </TabsTrigger>
            <TabsTrigger value="url" className="text-xs gap-1">
              <Link className="h-3 w-3" />
              图片链接
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-2">
            <div
              ref={dropZoneRef}
              tabIndex={0}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-all cursor-pointer",
                "focus:outline-none focus:ring-2 focus:ring-primary/20",
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/50",
                isUploading && "pointer-events-none opacity-60"
              )}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              {isUploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                  <p className="text-sm text-muted-foreground">上传中...</p>
                </div>
              ) : (
                <>
                  <div className="mb-3 rounded-full bg-muted p-3">
                    <ImageIcon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium mb-1">
                    拖拽图片到此处
                  </p>
                  <p className="text-xs text-muted-foreground mb-2">
                    或点击选择文件
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clipboard className="h-3 w-3" />
                    <span>支持 Ctrl+V 粘贴</span>
                  </div>
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="url" className="mt-2 space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="https://example.com/image.jpg"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleUrlSubmit();
                  }
                }}
              />
              <Button
                variant="outline"
                onClick={handleUrlSubmit}
                disabled={!urlInput.trim()}
              >
                确认
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      <p className="text-xs text-muted-foreground">
        建议尺寸：900×383 像素，支持 JPG/PNG/GIF，最大 5MB
      </p>
    </div>
  );
}
