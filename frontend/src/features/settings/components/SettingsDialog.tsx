"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setAuthToken } from "@/shared/api/client";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const [token, setToken] = useState("");

  useEffect(() => {
    if (open) {
      setToken(typeof window !== "undefined" ? window.localStorage.getItem("network_api_token") ?? "" : "");
    }
  }, [open]);

  const handleSave = () => {
    setAuthToken(token || null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent title="Настройки" description="Токен доступа к API (если сервер запущен с API_AUTH_TOKEN)">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-token">Bearer-токен API</Label>
            <Input id="api-token" type="password" value={token} onChange={(e) => setToken(e.currentTarget.value)} />
          </div>
          <p className="text-[10px] text-mutedSoft leading-relaxed">
            Оставьте пустым, если токен на сервере не configured. Токен хранится в локальном хранилище браузера.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Закрыть
            </Button>
            <Button type="button" onClick={handleSave} className="h-10">
              Сохранить
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
