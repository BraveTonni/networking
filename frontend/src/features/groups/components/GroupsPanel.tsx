"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useNetwork } from "@/features/network/model/store";
import { avatarDataUri } from "@/shared/lib/utils";

interface GroupsPanelProps {
  onCreateGroup: () => void;
  onEditGroup: (id: string) => void;
}

export function GroupsPanel({ onCreateGroup, onEditGroup }: GroupsPanelProps) {
  const network = useNetwork();
  const [query, setQuery] = useState("");

  const filtered = network.groups.filter((g) => !query || g.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <section className="border-b border-line bg-panel p-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-muted uppercase tracking-wider">Группы</span>
        <Button size="sm" onClick={onCreateGroup}>
          <span className="material-icons text-[12px]">add</span>
        </Button>
      </div>
      <Input placeholder="Поиск групп" value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="mb-3" />
      <div className="space-y-1.5">
        {filtered.map((group) => {
          const hidden = network.hiddenGroupIds.includes(group.id);
          const memberCount = network.people.filter((p) => p.groups.some((g) => g.id === group.id)).length;
          return (
            <div key={group.id} className="flex items-center gap-2 rounded-lg border border-transparent p-2 hover:border-line/50 hover:bg-raised/50">
              <Checkbox
                checked={!hidden}
                onCheckedChange={(checked) => {
                  network.toggleGroupHidden(group.id);
                }}
                className="shrink-0"
              />
              <div className="shrink-0 rounded-full" style={{ width: 10, height: 10, backgroundColor: group.color }} />
              <label className="flex-1 cursor-pointer text-xs text-muted truncate">{group.name}</label>
              <Badge className="text-[10px]">{memberCount}</Badge>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEditGroup(group.id);
                }}
                className="p-1 text-muted hover:text-ink"
                title="Переименовать"
              >
                <span className="material-icons text-[14px]">edit</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
