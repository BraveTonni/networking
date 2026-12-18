"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { GraphData, Group, Person, Relationship } from "@/entities/types";
import { getGraph, savePositions, resetPositions } from "@/features/network/api/graph";
import { listPeople } from "@/features/people/api/people";
import { listGroups } from "@/features/groups/api/groups";
import { listRelationships } from "@/features/relationships/api/relationships";
import { computeVisibleGraph } from "./filters";

interface NetworkContextValue {
  people: Person[];
  groups: Group[];
  relationships: Relationship[];
  graph: GraphData;
  visibleGraph: GraphData;
  loading: boolean;
  error: string | null;
  selectedPersonId: string | null;
  selectPerson: (id: string | null) => void;
  hiddenGroupIds: string[];
  setHiddenGroupIds: (ids: string[]) => void;
  toggleGroupHidden: (id: string) => void;
  relationshipKindFilter: string;
  setRelationshipKindFilter: (kind: string) => void;
  fieldFilter: string;
  setFieldFilter: (field: string) => void;
  focus: { id: string; token: number } | null;
  focusPerson: (id: string) => void;
  highlightPath: { personIds: string[]; edgeIds: string[] } | null;
  setHighlightPath: (path: { personIds: string[]; edgeIds: string[] } | null) => void;
  isolatedIds: string[] | null;
  setIsolatedIds: (ids: string[] | null) => void;
  refresh: () => void;
}

const NetworkContext = createContext<NetworkContextValue | null>(null);

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [graph, setGraph] = useState<GraphData>({ nodes: [], edges: [] });
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [hiddenGroupIds, setHiddenGroupIds] = useState<string[]>([]);
  const [relationshipKindFilter, setRelationshipKindFilter] = useState("all");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [focus, setFocus] = useState<{ id: string; token: number } | null>(null);
  const [highlightPath, setHighlightPath] = useState<{ personIds: string[]; edgeIds: string[] } | null>(null);
  const [isolatedIds, setIsolatedIds] = useState<string[] | null>(null);

  const refresh = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([listPeople(), listGroups(), listRelationships(), getGraph()])
      .then(([p, g, r, gr]) => {
        if (cancelled) {
          return;
        }
        setPeople(p);
        setGroups(g);
        setRelationships(r);
        setGraph(gr);
        setError(null);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const visibleGraph = computeVisibleGraph(people, graph, {
    hiddenGroupIds,
    relationshipKind: relationshipKindFilter,
    fieldFilter: fieldFilter,
  });

  const selectPerson = useCallback((id: string | null) => {
    setSelectedPersonId(id);
    if (id) {
      setFocus({ id, token: Date.now() });
    }
  }, []);

  const focusPerson = useCallback((id: string) => {
    setFocus({ id, token: Date.now() });
  }, []);

  return (
    <NetworkContext.Provider
      value={{
        people,
        groups,
        relationships,
        graph,
        visibleGraph,
        loading,
        error,
        selectedPersonId,
        selectPerson,
        hiddenGroupIds,
        setHiddenGroupIds,
        toggleGroupHidden: (id: string) => {
          setHiddenGroupIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
        },
        relationshipKindFilter,
        setRelationshipKindFilter,
        fieldFilter,
        setFieldFilter,
        focus,
        focusPerson,
        highlightPath,
        setHighlightPath,
        isolatedIds,
        setIsolatedIds,
        refresh,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export const useNetwork = (): NetworkContextValue => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error("useNetwork must be used within NetworkProvider");
  }
  return context;
};
