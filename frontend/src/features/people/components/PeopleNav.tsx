"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { initials } from "@/shared/lib/utils";
import { Input } from "@/components/ui/input";
import { useNetwork } from "@/features/network/model/store";

interface PeopleNavProps {
  onSelectPerson: (id: string) => void;
}

export function PeopleNav({ onSelectPerson }: PeopleNavProps) {
  const network = useNetwork();
  const [query, setQuery] = useState("");

  const filtered = network.people.filter(
    (p) =>
      !query ||
      p.display_name.toLowerCase().includes(query.toLowerCase()) ||
      (p.field ?? "").toLowerCase().includes(query.toLowerCase())
  );

  const palette = ["#6366F1", "#8B5CF6", "#EC4899", "#F43F5E", "#F59E0B", "#10B981", "#06B6D4", "#84CC16"];
  function avatarColor(name: string): string {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return palette[Math.abs(hash) % palette.length];
  }

  return (
    <section className="border-b border-line bg-panel p-3">
      <span className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">Люди</span>
      <Input placeholder="Поиск людей" value={query} onChange={(e) => setQuery(e.currentTarget.value)} className="mb-3" />
      <div className="max-h-44 overflow-y-auto space-y-1">
        {filtered.length === 0 ? (
          <div className="text-[11px] text-muted p-2">Нет совпадений</div>
        ) : (
          filtered.map((person) => {
            const selected = person.id === network.selectedPersonId;
            return (
              <button
                key={person.id}
                onClick={() => onSelectPerson(person.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors",
                  selected
                    ? "bg-accent/10 text-accent border border-accent/50"
                    : "text-muted hover:text-ink hover:bg-raised/50"
                )}
              >
                <div className="shrink-0 rounded-full overflow-hidden" style={{ width: 24, height: 24 }}>
                  {person.avatar_url ? (
                    <img src={person.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: avatarColor(person.display_name) }}>
                      <span className="text-[10px] font-semibold text-white">{initials(person.display_name)}</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-ink truncate">{person.display_name}</div>
                  {person.field ? <div className="text-[10px] text-muted truncate">{person.field}</div> : null}
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
