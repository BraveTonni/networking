"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { formatDate, formatDateTime } from "@/shared/lib/utils";
import { INTERACTION_KIND_LABELS } from "@/shared/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

interface PersonProfileDialogProps {
  open: boolean;
  personId: string;
  onClose: () => void;
  onSaved: () => void;
}

export function PersonProfileDialog({ open, personId, onClose, onSaved }: PersonProfileDialogProps) {
  const network = useNetwork();
  const [tab, setTab] = useState<string>("dossier");
  const [document, setDocument] = useState("");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  const [interactions, setInteractions] = useState<any[]>([]);
  const [interactionLoading, setInteractionLoading] = useState(false);
  const [newInteraction, setNewInteraction] = useState({
    kind: "meeting",
    occurred_at: new Date().toISOString().slice(0, 10),
    summary: "",
    notes: "",
  });

  const loadInteractions = useCallback(() => {
    setInteractionLoading(true);
    api
      .get<any[]>(`/people/${personId}/interactions`)
      .then(setInteractions)
      .catch(() => setInteractions([]))
      .finally(() => setInteractionLoading(false));
  }, [personId]);

  useEffect(() => {
    if (!open) {
      return;
    }
    setTab("dossier");
    setEditing(false);
    api
      .get<any>(`/people/${personId}/document`)
      .then((data) => {
        setDocument(data.content);
        setDraft(data.content);
      })
      .catch(() => {
        setDocument("");
        setDraft("");
      });
    loadInteractions();
  }, [open, personId, network.refresh]);

  const handleClose = (next: boolean) => {
    if (!next && dirtyRef.current) {
      if (!window.confirm("Есть несохранённые изменения в досье. Закрыть без сохранения?")) {
        return;
      }
    }
    onClose();
  };

  const handleSaveDocument = async () => {
    setSaving(true);
    try {
      await api.put(`/people/${personId}/document`, { content: draft });
      setDocument(draft);
      setEditing(false);
      setDirty(false);
      network.refresh();
      onSaved();
    } catch {
      alert("Не удалось сохранить досье");
    } finally {
      setSaving(false);
    }
  };

  const handleAddInteraction = async () => {
    setInteractionLoading(true);
    try {
      await api.post(`/people/${personId}/interactions`, newInteraction);
      setNewInteraction({ kind: "meeting", occurred_at: new Date().toISOString().slice(0, 10), summary: "", notes: "" });
      loadInteractions();
    } catch {
      alert("Не удалось добавить запись");
    } finally {
      setInteractionLoading(false);
    }
  };

  const handleDeleteInteraction = async (id: string) => {
    if (!window.confirm("Удалить запись взаимодействия?")) {
      return;
    }
    try {
      await api.del(`/interactions/${id}`);
      loadInteractions();
    } catch {
      alert("Не удалось удалить запись");
    }
  };

  const personRelations = network.relationships.filter(
    (r) => r.from_person_id === personId || r.to_person_id === personId
  );

  const person = network.people.find((p) => p.id === personId);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent title="Профиль" description={person?.display_name}>
        <Tabs value={tab} onValueChange={(value) => setTab(value as string)}>
          <TabsList className="gap-1">
            <TabsTrigger value="dossier">Досье</TabsTrigger>
            <TabsTrigger value="interactions">Взаимодействия</TabsTrigger>
            <TabsTrigger value="relationships">Связи</TabsTrigger>
          </TabsList>
          <TabsContent value="dossier" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">Markdown-досье</span>
              <div className="flex gap-2">
                {!editing ? (
                  <Button size="sm" onClick={() => setEditing(true)}>
                    Редактировать
                  </Button>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setDraft(document);
                      setEditing(false);
                      setDirty(false);
                    }}>
                      Отмена
                    </Button>
                    <Button size="sm" onClick={handleSaveDocument} disabled={!dirty || saving} className="h-9">
                      {saving ? "…" : "Сохранить"}
                    </Button>
                  </>
                )}
              </div>
            </div>
            {editing ? (
              <Textarea
                value={draft}
                onChange={(e) => {
                  setDraft(e.currentTarget.value);
                  setDirty(e.currentTarget.value !== document);
                }}
                className="font-mono text-sm h-[50vh] text-ink"
              />
            ) : (
              <div className="prose prose-invert prose-sm max-w-none text-ink">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>{document}</ReactMarkdown>
              </div>
            )}
          </TabsContent>
          <TabsContent value="interactions" className="space-y-4">
            <span className="text-[10px] font-semibold text-muted uppercase tracking-wider block mb-2">История взаимодействий</span>
            <div className="space-y-0">
              {interactions.length === 0 && (
                <div className="rounded-lg border border-line bg-panel p-3 text-center">
                  <span className="text-mutedSoft text-sm">Записей нет</span>
                </div>
              )}
              {interactions.map((item) => (
                <div key={item.id} className="border-b border-line/40 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="default">{INTERACTION_KIND_LABELS[item.kind] ?? item.kind}</Badge>
                    <span className="text-[10px] text-mutedSoft">{formatDateTime(item.occurred_at)}</span>
                  </div>
                  <div className="text-sm text-ink">{item.summary}</div>
                  {item.notes && <div className="text-sm text-muted mt-1">{item.notes}</div>}
                  <button onClick={() => handleDeleteInteraction(item.id)} className="text-[10px] text-danger mt-1">
                    Удалить
                  </button>
                </div>
              ))}
            </div>
            <div className="border border-line rounded-lg p-3 space-y-3">
              <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">Новая запись</span>
              <div className="grid grid-cols-2 gap-3">
                <Select value={newInteraction.kind} onValueChange={(kind) => setNewInteraction({ ...newInteraction, kind })}>
                  {[
                    ["meeting", "Встреча"],
                    ["call", "Звонок"],
                    ["chat", "Переписка"],
                    ["collaboration", "Совместная работа"],
                    ["business_meeting", "Деловая встреча"],
                    ["other", "Другое"],
                  ].map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </Select>
                <Input
                  type="date"
                  value={newInteraction.occurred_at}
                  onChange={(e) => setNewInteraction({ ...newInteraction, occurred_at: e.currentTarget.value })}
                />
              </div>
              <Input
                value={newInteraction.summary}
                onChange={(e) => setNewInteraction({ ...newInteraction, summary: e.currentTarget.value })}
                placeholder="Краткое описание"
              />
              <Textarea
                value={newInteraction.notes}
                onChange={(e) => setNewInteraction({ ...newInteraction, notes: e.currentTarget.value })}
                rows={2}
                placeholder="Заметки"
              />
              <Button onClick={handleAddInteraction} disabled={interactionLoading || !newInteraction.summary.trim()} className="h-9 w-fit">
                {interactionLoading ? "…" : "Добавить"}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="relationships" className="space-y-4">
            <span className="text-[10px] font-semibold text-muted uppercase tracking-wider block mb-2">Связи этого человека</span>
            {personRelations.length === 0 ? (
              <div className="rounded-lg border border-line bg-panel p-3 text-center">
                <span className="text-mutedSoft text-sm">Связей нет</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {personRelations.map((r) => {
                  const other = network.people.find((p) => p.id === (r.from_person_id === personId ? r.to_person_id : r.from_person_id));
                  return (
                    <div key={r.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-sm text-ink truncate block">{other ? other.display_name : "\u2014"}</span>
                        <span className="text-[10px] text-mutedSoft">{r.kind}</span>
                      </div>
                      <Button size="sm" onClick={() => api.del(`/relationships/${r.id}`).then(() => network.refresh())} variant="danger" className="h-8 px-2.5">
                        Удалить
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
