"use client";

import { useTranslation } from "@/i18n/client";
import { useI18n } from "@/i18n/client";
import { locales, localeNames, Locale } from "@/i18n/config";
import { useTheme } from "next-themes";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Check, Globe, Moon, Sun, Monitor, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { t } = useTranslation();
  const { locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  // 微信配置
  const wechatConfig = useQuery(api.settings.getWechatConfig);
  const setSetting = useMutation(api.settings.set);
  const [wechatAppId, setWechatAppId] = useState("");
  const [wechatAppSecret, setWechatAppSecret] = useState("");
  const [isSavingWechat, setIsSavingWechat] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 加载微信配置
  useEffect(() => {
    if (wechatConfig) {
      setWechatAppId(wechatConfig.appId || "");
      setWechatAppSecret(wechatConfig.appSecret || "");
    }
  }, [wechatConfig]);

  const handleSaveWechat = async () => {
    setIsSavingWechat(true);
    try {
      await setSetting({
        key: "wechat_config",
        value: {
          appId: wechatAppId,
          appSecret: wechatAppSecret,
        },
      });
      toast.success("配置已保存");
    } catch (error) {
      toast.error("保存失败");
    } finally {
      setIsSavingWechat(false);
    }
  };

  const themes = [
    { value: "light", label: t("settings.theme.light"), icon: Sun },
    { value: "dark", label: t("settings.theme.dark"), icon: Moon },
    { value: "system", label: t("settings.theme.system"), icon: Monitor },
  ];

  return (
    <div className="container mx-auto max-w-4xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t("settings.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("settings.description")}</p>
      </div>

      <div className="space-y-6">
        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              {t("settings.language.title")}
            </CardTitle>
            <CardDescription>{t("settings.language.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              {locales.map((loc) => (
                <Button
                  key={loc}
                  variant={locale === loc ? "default" : "outline"}
                  onClick={() => setLocale(loc)}
                  className="gap-2"
                >
                  {localeNames[loc]}
                  {locale === loc && <Check className="h-4 w-4" />}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Theme Settings */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.theme.title")}</CardTitle>
            <CardDescription>{t("settings.theme.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            {mounted && (
              <div className="flex gap-2">
                {themes.map((t) => (
                  <Button
                    key={t.value}
                    variant={theme === t.value ? "default" : "outline"}
                    onClick={() => setTheme(t.value)}
                    className="gap-2"
                  >
                    <t.icon className="h-4 w-4" />
                    {t.label}
                    {theme === t.value && <Check className="h-4 w-4" />}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* WeChat Settings */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.wechat.title")}</CardTitle>
            <CardDescription>{t("settings.wechat.description")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("settings.wechat.appId")}</label>
              <Input 
                placeholder="wx..." 
                value={wechatAppId}
                onChange={(e) => setWechatAppId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("settings.wechat.appSecret")}</label>
              <Input 
                type="password" 
                placeholder="••••••••" 
                value={wechatAppSecret}
                onChange={(e) => setWechatAppSecret(e.target.value)}
              />
            </div>
            <Button 
              onClick={handleSaveWechat} 
              disabled={isSavingWechat}
            >
              {isSavingWechat && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("settings.wechat.save")}
            </Button>
          </CardContent>
        </Card>

        {/* Account Settings */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.account.title")}</CardTitle>
            <CardDescription>{t("settings.account.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              账户信息由 Clerk 管理。点击左侧边栏的头像可以管理您的账户。
            </p>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">{t("settings.danger.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {t("settings.danger.deleteWarning")}
            </p>
            <Button variant="destructive">{t("settings.danger.deleteAccount")}</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
