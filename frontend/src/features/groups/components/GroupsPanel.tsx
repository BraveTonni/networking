"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useNetwork } from "@/features/network/model/store";

interface GroupsPanelProps {
  onCreateGroup: () => void;
  onEditGroup: (id: string) => void;
}

export function GroupsPanel({ onCreateGroup, onEditGroup }: GroupsPanelProps) {
  const network = useNetwork();
  const [query, setQuery] = useState("");

  const filtered = network.groups.filter((g) => !query || g.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <section className="border-b border-line bg-panel p-4">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">Группы</span>
        <Button size="sm" onClick={onCreateGroup}>
          <span className="material-icons text-[12px]">add</span>
        </Button>
      </div>
      <Input placeholder="Поиск групп" value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="mb-3" />
      <div className="space-y-1">
        {filtered.map((group) => {
          const hidden = network.hiddenGroupIds.includes(group.id);
          const memberCount = network.people.filter((p) => p.groups.some((g) => g.id === group.id)).length;
          return (
            <div
              key={group.id}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border border-transparent p-2.5 transition-colors",
                hidden ? "bg-panel/50 text-mutedSoft" : "hover:bg-raised/50 hover:border-line/50"
              )}
            >
              <Checkbox
                checked={!hidden}
                onCheckedChange={(checked) => {
                  network.toggleGroupHidden(group.id);
                }}
                className="shrink-0"
              />
              <div className="shrink-0 rounded-full" style={{ width: 10, height: 10, backgroundColor: group.color }} />
              <label className="flex-1 cursor-pointer text-xs text-ink truncate">{group.name}</label>
              <Badge variant="default" className="shrink-0 text-[9px]">
                {memberCount}
              </Badge>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditGroup(group.id);
                }}
                className="p-1 text-mutedSoft hover:text-ink"
                title="Переименовать"
              >
                <span className="material-icons text-[14px]">edit</span>
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-[11px] text-mutedSoft text-center py-2">Групп нет</div>
        )}
      </div>
    </section>
  );
}
