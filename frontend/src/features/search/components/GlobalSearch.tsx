"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { initials } from "@/shared/lib/utils";
import type { SearchResults } from "@/entities/types";

interface GlobalSearchProps {
  onSelectPerson: (id: string) => void;
  onSelectGroup: (id: string) => void;
}

export function GlobalSearch({ onSelectPerson, onSelectGroup }: GlobalSearchProps) {
  const network = useNetwork();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (!query.trim()) {
      setResults(null);
      setOpen(false);
      return;
    }
    timerRef.current = setTimeout(async () => {
      try {
        const data = await api.get<SearchResults>("/search?q=" + encodeURIComponent(query));
        setResults(data);
        setOpen(true);
      } catch {
        setResults(null);
      }
    }, 250);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [query]);

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        placeholder="Поиск людей, групп, досье"
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && results && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-line bg-panel shadow-2xl max-h-80 overflow-y-auto">
          {results.people.length > 0 && (
            <div className="px-2 pt-2">
              <span className="text-[10px] font-semibold text-muted block mb-1 px-2">Люди</span>
              {results.people.map((person) => (
                <button
                  key={person.id}
                  onClick={() => {
                    setOpen(false);
                    onSelectPerson(person.id);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm rounded-lg transition-colors hover:bg-raised"
                >
                  <div className="shrink-0 rounded-xl overflow-hidden" style={{ width: 20, height: 20 }}>
                    {person.avatar_url ? (
                      <img src={person.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: "#161C29" }}>
                        <span className="text-[10px] font-semibold text-white">{initials(person.display_name)}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-ink truncate min-w-0">{person.display_name}</span>
                </button>
              ))}
            </div>
          )}
          {results.groups.length > 0 && (
            <div className="px-2 pt-2">
              <span className="text-[10px] font-semibold text-muted block mb-1 px-2">Группы</span>
              {results.groups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => {
                    setOpen(false);
                    onSelectGroup(group.id);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm rounded-lg transition-colors hover:bg-raised"
                >
                  <span className="shrink-0 rounded-full" style={{ width: 10, height: 10, backgroundColor: group.color }} />
                  <span className="text-ink truncate min-w-0">{group.name}</span>
                </button>
              ))}
            </div>
          )}
          {results.documents.length > 0 && (
            <div className="px-2 pt-2">
              <span className="text-[10px] font-semibold text-muted block mb-1 px-2">Досье</span>
              {results.documents.map((doc) => (
                <button
                  key={doc.person_id}
                  onClick={() => {
                    setOpen(false);
                    onSelectPerson(doc.person_id);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm rounded-lg transition-colors hover:bg-raised"
                >
                  <span className="material-icons text-[14px] text-mutedSoft">description</span>
                  <div className="min-w-0 flex-1">
                    <span className="text-ink text-sm truncate">{doc.person_name}</span>
                    <span className="text-[10px] text-mutedSoft truncate">{doc.excerpt}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
