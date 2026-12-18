"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { RELATIONSHIP_KIND_PRESETS } from "@/shared/lib/utils";

interface RelationshipDialogProps {
  open: boolean;
  relationshipId?: string;
  presetFromId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export function RelationshipDialog({ open, relationshipId, presetFromId, onClose, onSaved }: RelationshipDialogProps) {
  const network = useNetwork();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [rel, setRel] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    from_person_id: "",
    to_person_id: "",
    kind: "",
    description: "",
    notes: "",
    is_directed: false,
  });

  useEffect(() => {
    if (!open) {
      return;
    }
    setMode(relationshipId ? "edit" : "create");
    setForm({ from_person_id: "", to_person_id: "", kind: "", description: "", notes: "", is_directed: false });
    setRel(null);
    if (relationshipId) {
      setLoading(true);
      api
        .get<any>(`/relationships/${relationshipId}`)
        .then((data) => {
          setRel(data);
          setForm({
            from_person_id: data.from_person_id,
            to_person_id: data.to_person_id,
            kind: data.kind,
            description: data.description ?? "",
            notes: data.notes ?? "",
            is_directed: !!data.is_directed,
          });
        })
        .finally(() => setLoading(false));
    } else {
      const from = presetFromId ?? network.people.find((p) => p.is_self)?.id ?? network.people[0]?.id ?? "";
      setForm((prev) => ({ ...prev, from_person_id: from }));
    }
  }, [open, relationshipId, presetFromId, network.people]);

  const others = useCallback(
    (excludeId: string) => network.people.filter((p) => p.id !== excludeId),
    [network.people]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.from_person_id || !form.to_person_id || form.from_person_id === form.to_person_id || !form.kind.trim()) {
      return;
    }
    setSaving(true);
    try {
      if (mode === "create") {
        await api.post("/relationships", {
          from_person_id: form.from_person_id,
          to_person_id: form.to_person_id,
          kind: form.kind.trim(),
          description: form.description.trim() || undefined,
          notes: form.notes.trim() || undefined,
          is_directed: form.is_directed,
        });
      } else if (rel) {
        await api.patch(`/relationships/${rel.id}`, {
          kind: form.kind.trim(),
          description: form.description.trim() || undefined,
          notes: form.notes.trim() || undefined,
          is_directed: form.is_directed,
        });
      }
      network.refresh();
      onSaved();
      onClose();
    } catch {
      alert("Не удалось сохранить связь");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        title={mode === "create" ? "Новая связь" : "Редактирование связи"}
        description={mode === "edit" ? (rel ? `${rel.from_person_id} \u2194 ${rel.to_person_id}` : undefined) : undefined}
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="space-y-2">
            <Label htmlFor="from_person_id">От</Label>
            <Select value={form.from_person_id} onValueChange={(id) => setForm({ ...form, from_person_id: id })}>
              {network.people.map((p) => (
                <option key={p.id} value={p.id}>{p.display_name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="to_person_id">Кому</Label>
            <Select value={form.to_person_id} onValueChange={(id) => setForm({ ...form, to_person_id: id })}>
              {others(form.from_person_id).map((p) => (
                <option key={p.id} value={p.id}>{p.display_name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="kind">Тип связи</Label>
            <input
              id="kind"
              list="kind-presets"
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.currentTarget.value })}
              className="h-9 w-full rounded-xl border border-line bg-raised px-3 text-sm text-ink outline-none focus:border-accent focus-visible:ring-1 focus-visible:ring-accent"
            />
            <datalist id="kind-presets">
              {RELATIONSHIP_KIND_PRESETS.map((kind) => (
                <option key={kind} value={kind}>{kind}</option>
              ))}
            </datalist>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Input id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.currentTarget.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Заметки</Label>
            <Textarea id="notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.currentTarget.value })} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Checkbox id="is_directed" checked={form.is_directed} onCheckedChange={(checked) => setForm({ ...form, is_directed: checked })} />
              <Label htmlFor="is_directed" className="mb-0">
                Направленная связь (от первого ко второму)
              </Label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" variant="primary" disabled={saving} className="h-10">
              {saving ? "…" : mode === "create" ? "Создать" : "Сохранить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
