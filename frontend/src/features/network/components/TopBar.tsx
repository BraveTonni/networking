"use client";

import { Button } from "@/components/ui/button";
import { useNetwork } from "@/features/network/model/store";
import { GlobalSearch } from "@/features/search/components/GlobalSearch";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface TopBarProps {
  onCreatePerson: () => void;
  onCreateRelationship: () => void;
  onCreateGroup: () => void;
  onFindPath: () => void;
  onOpenSettings: () => void;
}

export function TopBar({ onCreatePerson, onCreateRelationship, onCreateGroup, onFindPath, onOpenSettings }: TopBarProps) {
  const network = useNetwork();

  return (
    <header className="h-14 border-b border-line bg-panel flex items-center justify-between px-4 shrink-0 z-20">
      <div className="flex items-center gap-3">
        <span className="material-icons text-accent">hub</span>
        <span className="font-semibold text-ink tracking-tight">Network</span>
      </div>
      <div className="flex-1 max-w-3xl">
        <GlobalSearch
          onSelectPerson={(id) => network.selectPerson(id)}
          onSelectGroup={(id) => {
            network.setHiddenGroupIds(network.groups.map((g) => g.id).filter((gid) => gid !== id));
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button variant="primary" onClick={onCreatePerson} className="h-10 px-3">
          <span className="material-icons mr-1.5 text-[16px]">person_add</span> Человек
        </Button>
        <Button onClick={onCreateRelationship} className="h-10 px-3" disabled={network.people.length < 2}>
          <span className="material-icons mr-1.5 text-[16px]">link</span> Связь
        </Button>
        <Button onClick={onCreateGroup} className="h-10 px-3">
          <span className="material-icons mr-1.5 text-[16px]">group</span> Группа
        </Button>
        <Button onClick={onFindPath} size="icon" title="Поиск пути между людьми" disabled={network.people.length < 2}>
          <span className="material-icons">route</span>
        </Button>
        <Button onClick={onOpenSettings} size="icon" title="Настройки">
          <span className="material-icons">settings</span>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
