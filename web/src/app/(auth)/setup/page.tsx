"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localizedError } from "@/i18n/errors";
import { api } from "@/lib/api";
import { auth } from "@/lib/auth";

export default function SetupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<unknown>("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  // 查不到初始化状态时不能默认当成"未初始化"——那样会把初始化表单摆给一个
  // 其实已经设过密码的实例，用户照着填就会覆盖掉原密码。此时关闭入口。
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    api
      .authStatus()
      .then(({ initialized }) => {
        if (initialized) router.replace("/login");
      })
      .catch((err) => {
        setError(err);
        setUnavailable(true);
      })
      .finally(() => setChecking(false));
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("auth.passwordMismatch");
      return;
    }
    if (password.length < 8) {
      setError("auth.passwordMin");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { token } = await api.initPassword(password);
      auth.setToken(token);
      router.replace("/function/tasks");
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }

  if (checking) return null;

  return (
    <div className="flex min-h-dvh bg-background">
      {/* Left panel */}
      <div className="leishen-login-art hidden min-h-dvh w-[46%] flex-col justify-end p-12 lg:flex xl:p-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-mark.png" alt="雷神" width={1024} height={1024} />
        <div className="relative z-10">
          <div className="leishen-eyebrow">LEISHEN // FIRST RUN</div>
          <h1 className="mt-2 text-5xl font-bold tracking-[0.18em] text-white">雷神</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
            第一次启动。设置一个登录密码，进入你的本地渗透测试作战台。
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="leishen-tag leishen-tag-accent">LOCAL ONLY</span>
            <span className="leishen-tag">3-LAYER GUARD</span>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="leishen-auth-panel relative flex min-h-dvh w-full items-center justify-center p-5 sm:p-8 lg:w-[54%]">
        <div className="leishen-login-card">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <span className="leishen-mark" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.png" alt="" width={40} height={40} />
            </span>
            <span>
              <span className="leishen-wordmark">雷神</span>
              <span className="leishen-wordmark-sub">LEISHEN · PENTEST AGENT</span>
            </span>
          </div>
          <div className="space-y-3">
            <div className="leishen-eyebrow">SECURE CONSOLE</div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {unavailable ? t("auth.statusUnknown") : t("auth.initPassword")}
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              {unavailable ? t("auth.setupUnavailable") : t("auth.setupWelcome")}
            </p>
          </div>
          {unavailable ? (
            <div className="mt-8 flex flex-col gap-4">
              {Boolean(error) && <p className="text-center text-sm text-destructive">{localizedError(error, t)}</p>}
              <Button type="button" className="w-full" onClick={() => window.location.reload()}>
                {t("common.retry")}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="password">{t("account.newPassword")}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.minPlaceholder")}
                  autoFocus
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm">{t("auth.confirmPassword")}</Label>
                <Input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder={t("auth.reenterPassword")}
                  autoComplete="new-password"
                />
              </div>
              {Boolean(error) && <p className="text-sm text-destructive">{localizedError(error, t)}</p>}
              <Button type="submit" className="w-full" disabled={loading || !password || !confirm}>
                {loading ? t("auth.saving") : t("auth.setupAndLogin")}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
