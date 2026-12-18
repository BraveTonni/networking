"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useNetwork } from "@/features/network/model/store";
import { getIsolated } from "@/features/network/api/graph";

interface FiltersPanelProps {
  onPath: () => void;
}

export function FiltersPanel({ onPath }: FiltersPanelProps) {
  const network = useNetwork();
  const kinds = Array.from(new Set(network.relationships.map((r) => r.kind))).sort();
  const fields = (Array.from(new Set(network.people.map((p) => p.field).filter(Boolean))) as string[]).sort();

  const [isolatedLoading, setIsolatedLoading] = useState(false);

  const showIsolated = async () => {
    if (network.isolatedIds) {
      network.setIsolatedIds(null);
      return;
    }
    setIsolatedLoading(true);
    try {
      const data = await getIsolated();
      network.setIsolatedIds(data.people.map((p) => p.id));
    } finally {
      setIsolatedLoading(false);
    }
  };

  return (
    <section className="border-b border-line bg-panel p-4">
      <span className="text-[10px] font-semibold text-muted uppercase tracking-wider block mb-2.5">Фильтры</span>
      <div className="space-y-2.5">
        <Select
          value={network.relationshipKindFilter}
          onValueChange={(kind) => network.setRelationshipKindFilter(kind)}
          className="w-full"
        >
          <option value="all">Все типы связей</option>
          {kinds.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </Select>
        <Select
          value={network.fieldFilter}
          onValueChange={(field) => network.setFieldFilter(field)}
          className="w-full"
        >
          <option value="all">Все сферы деятельности</option>
          {fields.map((field) => (
            <option key={field} value={field}>
              {field}
            </option>
          ))}
        </Select>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={showIsolated} disabled={isolatedLoading}>
            {isolatedLoading ? "…" : network.isolatedIds ? "Скрыть изолированных" : "Показать изолированных"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              network.setHiddenGroupIds([]);
              network.setRelationshipKindFilter("all");
              network.setFieldFilter("all");
              network.setIsolatedIds(null);
            }}
          >
            Сброс
          </Button>
        </div>
      </div>
    </section>
  );
}
