"use client";

import * as React from "react";

import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localizedError } from "@/i18n/errors";
import { api } from "@/lib/api";
import { auth } from "@/lib/auth";

export function ChangeUsernameDialog({
  open,
  onOpenChange,
  currentUsername,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly currentUsername: string;
}) {
  const { t } = useTranslation();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setUsername("");
      setPassword("");
    }
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error(t("account.usernameRequired"));
      return;
    }
    setSaving(true);
    api
      .changeUsername(password, username.trim())
      .then((res) => {
        if (res.token) auth.setToken(res.token);
        toast.success(t("account.usernameChanged"));
        onOpenChange(false);
        window.setTimeout(() => window.location.reload(), 450);
      })
      .catch((err) =>
        toast.error(t("account.usernameChangeFailed", { message: localizedError(err, t) })),
      )
      .finally(() => setSaving(false));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{t("account.changeUsername")}</DialogTitle>
            <DialogDescription>
              {t("account.usernameFixed")} <b>{currentUsername}</b>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cu-new">{t("account.newUsername")}</Label>
              <Input
                id="cu-new"
                value={username}
                autoComplete="username"
                placeholder={currentUsername}
                disabled={saving}
                onChange={(e) => setUsername(e.target.value)}
              />
              <p className="text-muted-foreground text-xs">{t("account.usernameHint")}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cu-password">{t("account.currentPassword")}</Label>
              <Input
                id="cu-password"
                type="password"
                autoComplete="current-password"
                value={password}
                disabled={saving}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving || !username.trim() || !password}>
              {saving ? t("account.changing") : t("account.confirmChange")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
