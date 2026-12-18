"use client";

import { FiltersPanel } from "@/features/network/components/FiltersPanel";
import { useNetwork } from "@/features/network/model/store";

interface LeftPanelProps {
  onCreateGroup: () => void;
  onEditGroup: (id: string) => void;
  onFindPath: () => void;
}

export function LeftPanel({ onCreateGroup, onEditGroup, onFindPath }: LeftPanelProps) {
  const network = useNetwork();
  return (
    <aside className="w-80 border-r border-line bg-panel flex flex-col shrink-0 overflow-y-auto">
      <section className="border-b border-line bg-panel p-3">
        <span className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">Люди</span>
        <span className="text-muted text-sm">Список пуст</span>
      </section>
      <section className="border-b border-line bg-panel p-3">
        <span className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">Группы</span>
        <span className="text-muted text-sm">Список пуст</span>
      </section>
      <FiltersPanel onPath={onFindPath} />
    </aside>
  );
}
