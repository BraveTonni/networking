"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { parseSocialLinks, serializeSocialLinks } from "@/shared/lib/social";

interface PersonFormDialogProps {
  open: boolean;
  personId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export function PersonFormDialog({ open, personId, onClose, onSaved }: PersonFormDialogProps) {
  const network = useNetwork();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [person, setPerson] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    display_name: "",
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    telegram: "",
    social_links: "",
    workplace: "",
    position: "",
    field: "",
    acquaintance_date: "",
    acquaintance_source: "",
    summary: "",
    is_self: false,
    group_ids: [] as string[],
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setMode(personId ? "edit" : "create");
    setForm({
      display_name: "",
      first_name: "",
      last_name: "",
      phone: "",
      email: "",
      telegram: "",
      social_links: "",
      workplace: "",
      position: "",
      field: "",
      acquaintance_date: "",
      acquaintance_source: "",
      summary: "",
      is_self: false,
      group_ids: [],
    });
    setAvatarFile(null);
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
    if (personId) {
      setLoading(true);
      api
        .get<any>(`/people/${personId}`)
        .then((data) => {
          setPerson(data);
          setForm({
            display_name: data.display_name,
            first_name: data.first_name ?? "",
            last_name: data.last_name ?? "",
            phone: data.phone ?? "",
            email: data.email ?? "",
            telegram: data.telegram ?? "",
            social_links: serializeSocialLinks(data.social_links),
            workplace: data.workplace ?? "",
            position: data.position ?? "",
            field: data.field ?? "",
            acquaintance_date: data.acquaintance_date ?? "",
            acquaintance_source: data.acquaintance_source ?? "",
            summary: data.summary ?? "",
            is_self: !!data.is_self,
            group_ids: data.groups.map((g: any) => g.id),
          });
        })
        .finally(() => setLoading(false));
    }
  }, [open, personId]);

  const handleChange = useCallback(
    (key: string, value: unknown) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.display_name.trim()) {
      return;
    }
    setSaving(true);
    try {
      const payload: any = {
        display_name: form.display_name.trim(),
        first_name: form.first_name.trim() || undefined,
        last_name: form.last_name.trim() || undefined,
        phone: form.phone.trim() || undefined,
        email: form.email.trim() || undefined,
        telegram: form.telegram.trim() || undefined,
        social_links: parseSocialLinks(form.social_links),
        workplace: form.workplace.trim() || undefined,
        position: form.position.trim() || undefined,
        field: form.field.trim() || undefined,
        acquaintance_date: form.acquaintance_date || undefined,
        acquaintance_source: form.acquaintance_source.trim() || undefined,
        summary: form.summary.trim() || undefined,
        is_self: form.is_self,
        group_ids: form.group_ids,
      };
      let id = personId;
      if (mode === "create") {
        const created = await api.post<any>("/people", payload);
        id = created.id;
      } else {
        await api.patch(`/people/${id}`, payload);
      }
      if (avatarFile && id) {
        const formData = new FormData();
        formData.append("file", avatarFile);
        await api.upload(`/people/${id}/avatar`, formData);
      }
      network.refresh();
      onSaved();
      onClose();
    } catch {
      alert("Не удалось сохранить человека");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0] ?? null;
    setAvatarFile(file);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent title={mode === "create" ? "Новый человек" : "Редактирование"} description={mode === "edit" ? person?.display_name : undefined}>
        <form onSubmit={handleSubmit} className="space-y-5 max-h-[70vh] overflow-y-auto">
          <section className="space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="display_name">Отображаемое имя</Label>
                <Input id="display_name" required value={form.display_name} onChange={(e) => handleChange("display_name", e.currentTarget.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="first_name">Имя</Label>
                <Input id="first_name" value={form.first_name} onChange={(e) => handleChange("first_name", e.currentTarget.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Фамилия</Label>
                <Input id="last_name" value={form.last_name} onChange={(e) => handleChange("last_name", e.currentTarget.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => handleChange("email", e.currentTarget.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" value={form.phone} onChange={(e) => handleChange("phone", e.currentTarget.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telegram">Telegram</Label>
                <Input id="telegram" value={form.telegram} onChange={(e) => handleChange("telegram", e.currentTarget.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workplace">Место работы</Label>
                <Input id="workplace" value={form.workplace} onChange={(e) => handleChange("workplace", e.currentTarget.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Должность</Label>
                <Input id="position" value={form.position} onChange={(e) => handleChange("position", e.currentTarget.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="field">Сфера деятельности</Label>
              <Input id="field" value={form.field} onChange={(e) => handleChange("field", e.currentTarget.value)} />
            </div>
          </section>

          <section className="border-t border-line pt-4 space-y-2">
            <Label htmlFor="acquaintance_date">Дата знакомства</Label>
            <Input id="acquaintance_date" type="date" value={form.acquaintance_date} onChange={(e) => handleChange("acquaintance_date", e.currentTarget.value)} />
          </section>

          <section className="space-y-2">
            <Label htmlFor="acquaintance_source">Источник знакомства</Label>
            <Input id="acquaintance_source" value={form.acquaintance_source} onChange={(e) => handleChange("acquaintance_source", e.currentTarget.value)} />
          </section>

          <section className="space-y-2">
            <Label htmlFor="summary">Краткое описание</Label>
            <Textarea id="summary" rows={3} value={form.summary} onChange={(e) => handleChange("summary", e.currentTarget.value)} />
          </section>

          <section className="space-y-2">
            <Label htmlFor="social_links">Социальные сети (каждая строка: Название: ссылка)</Label>
            <Textarea id="social_links" rows={3} value={form.social_links} onChange={(e) => handleChange("social_links", e.currentTarget.value)} />
          </section>

          <section className="space-y-2">
            <Label htmlFor="avatar">Аватар</Label>
            <input
              id="avatar"
              ref={avatarInputRef}
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleAvatarChange}
              className="block w-full text-sm text-ink file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-accent file:text-white"
            />
            {avatarFile && <div className="text-[10px] text-mutedSoft">Выбрано: {avatarFile.name}</div>}
            {mode === "edit" && person?.avatar_url && (
              <div className="flex items-center gap-2">
                <img src={person.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                <Button size="sm" variant="danger" onClick={() => setAvatarFile(null)}>
                  Убрать файл
                </Button>
              </div>
            )}
          </section>

          <section className="border-t border-line pt-4 space-y-2">
            <div className="flex items-center gap-2">
              <Checkbox id="is_self" checked={form.is_self} onCheckedChange={(checked) => handleChange("is_self", checked)} />
              <Label htmlFor="is_self" className="mb-0">
                Это я (пользователь системы)
              </Label>
            </div>
            <div>
              <Label htmlFor="groups">Группы</Label>
              <div className="max-h-40 overflow-y-auto border border-line rounded-lg p-2 space-y-1.5">
                {network.groups.map((group) => (
                  <label key={group.id} className="flex items-center gap-2 cursor-pointer text-sm">
                    <Checkbox
                      id={`group-${group.id}`}
                      checked={form.group_ids.includes(group.id)}
                      onCheckedChange={(checked) => {
                        handleChange(
                          "group_ids",
                          checked ? [...form.group_ids, group.id] : form.group_ids.filter((id) => id !== group.id)
                        );
                      }}
                    />
                    <span className="text-ink">{group.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" variant="primary" disabled={saving} className="h-10">
              {saving ? "Сохранение…" : mode === "create" ? "Создать" : "Сохранить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
