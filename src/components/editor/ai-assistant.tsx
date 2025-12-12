"use client";

import { useState } from "react";
import { useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useTranslation } from "@/i18n/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Sparkles,
  Send,
  ArrowRight,
  Wand2,
  Minimize2,
  Maximize2,
  Languages,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIAssistantProps {
  selectedText?: string;
  onInsert?: (text: string) => void;
}

export function AIAssistant({ selectedText, onInsert }: AIAssistantProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const chat = useAction(api.ai.chat);

  const quickActions = [
    { type: "continue" as const, icon: ArrowRight, label: t("ai.continue") },
    { type: "improve" as const, icon: Wand2, label: t("ai.improve") },
    { type: "simplify" as const, icon: Minimize2, label: t("ai.simplify") },
    { type: "expand" as const, icon: Maximize2, label: t("ai.expand") },
    { type: "translate" as const, icon: Languages, label: t("ai.translate") },
  ];

  const handleQuickAction = async (type: typeof quickActions[number]["type"]) => {
    if (!selectedText) return;
    
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: `${type}: ${selectedText.slice(0, 100)}...` }]);

    try {
      const result = await chat({
        prompt: selectedText,
        context: selectedText,
        type,
      });

      if (result.success && result.content) {
        setMessages((prev) => [...prev, { role: "assistant", content: result.content }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: "抱歉，处理请求时出错了。" }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "抱歉，服务暂时不可用。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const result = await chat({
        prompt: userMessage,
        context: selectedText,
        type: "question",
      });

      if (result.success && result.content) {
        setMessages((prev) => [...prev, { role: "assistant", content: result.content }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: "抱歉，处理请求时出错了。" }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "抱歉，服务暂时不可用。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInsert = (content: string) => {
    onInsert?.(content);
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Sparkles className="h-4 w-4" />
          {t("ai.title")}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            {t("ai.title")}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100vh-120px)] mt-4">
          {/* Quick Actions */}
          {selectedText && (
            <div className="mb-4">
              <p className="text-xs text-muted-foreground mb-2">
                已选中 {selectedText.length} 个字符
              </p>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.type}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickAction(action.type)}
                    disabled={isLoading}
                    className="gap-1"
                  >
                    <action.icon className="h-3 w-3" />
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>向 AI 提问或使用快捷操作</p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      "rounded-lg p-3",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground ml-8"
                        : "bg-muted mr-8"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    {msg.role === "assistant" && onInsert && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-7 text-xs"
                        onClick={() => handleInsert(msg.content)}
                      >
                        插入到编辑器
                      </Button>
                    )}
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("ai.generating")}
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="flex gap-2 mt-4">
            <Input
              placeholder={t("ai.askQuestion")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              disabled={isLoading}
            />
            <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
