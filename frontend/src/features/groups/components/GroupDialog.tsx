"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { GROUP_COLOR_PRESETS } from "@/shared/lib/utils";

interface GroupDialogProps {
  open: boolean;
  groupId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export function GroupDialog({ open, groupId, onClose, onSaved }: GroupDialogProps) {
  const network = useNetwork();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", color: "#6366F1" });

  const COLOR_PRESET = GROUP_COLOR_PRESETS;

  useEffect(() => {
    if (!open) {
      return;
    }
    setMode(groupId ? "edit" : "create");
    setForm({ name: "", color: "#6366F1" });
    setGroup(null);
    if (groupId) {
      setLoading(true);
      api
        .get<any>(`/groups/${groupId}`)
        .then((data) => {
          setGroup(data);
          setForm({ name: data.name, color: data.color });
        })
        .catch(() => {
          onClose();
        })
        .finally(() => setLoading(false));
    }
  }, [open, groupId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      return;
    }
    setSaving(true);
    try {
      if (mode === "create") {
        await api.post("/groups", { name: form.name.trim(), color: form.color });
      } else if (group) {
        await api.patch(`/groups/${group.id}`, { name: form.name.trim(), color: form.color });
      }
      network.refresh();
      onSaved();
      onClose();
    } catch {
      alert("Не удалось сохранить группу");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent title={mode === "create" ? "Новая группа" : "Редактирование группы"} description={group?.name}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Название группы</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.currentTarget.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="color">Цвет</Label>
            <div className="flex items-center gap-2">
              <input
                id="color"
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.currentTarget.value })}
                className="h-9 w-9 rounded-lg border-0 bg-transparent cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {COLOR_PRESET.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm({ ...form, color })}
                    className={`w-6 h-6 rounded-full border border-white/50 shadow-sm ${form.color === color ? "ring-2 ring-offset-2 ring-accent" : ""}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "…" : mode === "create" ? "Создать" : "Сохранить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
