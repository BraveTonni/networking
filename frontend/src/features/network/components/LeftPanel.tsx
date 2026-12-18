"use client";

import { PeopleNav } from "@/features/people/components/PeopleNav";
import { GroupsPanel } from "@/features/groups/components/GroupsPanel";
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
      <PeopleNav onSelectPerson={(id) => network.selectPerson(id)} />
      <GroupsPanel onCreateGroup={onCreateGroup} onEditGroup={onEditGroup} />
      <FiltersPanel onPath={onFindPath} />
    </aside>
  );
}
