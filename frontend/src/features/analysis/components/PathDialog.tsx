"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { PersonLite } from "@/entities/types";

interface PathDialogProps {
  open: boolean;
  onClose: () => void;
  onHighlight: (path: { personIds: string[]; edgeIds: string[] }) => void;
}

export function PathDialog({ open, onClose, onHighlight }: PathDialogProps) {
  const network = useNetwork();
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const peopleLite = network.people.map((p) => ({ id: p.id, display_name: p.display_name, avatar_url: p.avatar_url }));

  const findPath = useCallback(async () => {
    if (!fromId || !toId || fromId === toId) {
      return;
    }
    setLoading(true);
    try {
      const data = await api.get<any>(`/graph/paths?from=${encodeURIComponent(fromId)}&to=${encodeURIComponent(toId)}`);
      setResult(data);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [fromId, toId]);

  useEffect(() => {
    if (!open) {
      setResult(null);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent title="Поиск пути между людьми">
        <form onSubmit={(e) => { e.preventDefault(); findPath(); }} className="space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="space-y-2">
            <Label htmlFor="path-from">От кого</Label>
            <Select id="path-from" value={fromId} onValueChange={setFromId}>
              {peopleLite.map((p) => (
                <option key={p.id} value={p.id}>{p.display_name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="path-to">К кому</Label>
            <Select id="path-to" value={toId} onValueChange={setToId}>
              {peopleLite.map((p) => (
                <option key={p.id} value={p.id}>{p.display_name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Button type="submit" variant="primary" disabled={loading || !fromId || !toId || fromId === toId} className="w-full h-10">
              {loading ? "Поиск…" : "Найти путь"}
            </Button>
          </div>
          {result && (
            <div className="border border-line rounded-xl p-3 space-y-2">
              {result.found ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">
                      Путь ({result.distance} переход{result.distance === 1 ? "я" : "й"})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {result.people.map((person: any, index: number) => (
                      <div key={person.id} className="flex items-center gap-2">
                        {index > 0 && (
                          <span className="text-mutedSoft text-[10px]">\u2192</span>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="shrink-0 rounded-xl overflow-hidden" style={{ width: 18, height: 18 }}>
                            {person.avatar_url ? (
                              <img src={person.avatar_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: "#161C29" }}>
                                <span className="text-[9px] font-semibold text-white">{person.display_name.split(/\s+/).map((p: string) => p[0]).join("")}</span>
                              </div>
                            )}
                          </span>
                          <span className="text-sm text-ink">{person.display_name}</span>
                        </div>
                        {index < result.people.length - 1 && (
                          <span className="text-[10px] text-mutedSoft">{result.relationships[index]?.kind ?? "\u2014"}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button size="sm" onClick={() => onHighlight({ personIds: result.people.map((p: any) => p.id), edgeIds: result.relationships.map((r: any) => r.id) })}>
                    Подсветить на графе
                  </Button>
                </>
              ) : (
                <span className="text-mutedSoft text-sm">Путь не найден: люди не связаны сетью знакомств.</span>
              )}
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
