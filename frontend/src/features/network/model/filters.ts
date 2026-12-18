import type { GraphData, Person } from "@/entities/types";

export interface GraphFilters {
  hiddenGroupIds: string[];
  relationshipKind: string;
  fieldFilter: string;
}

export function computeVisibleGraph(people: Person[], graph: GraphData, filters: GraphFilters): GraphData {
  const hidden = new Set(filters.hiddenGroupIds);
  const personById = new Map(people.map((p) => [p.id, p]));

  const nodeVisible = (node: { id: string }): boolean => {
    const person = personById.get(node.id);
    if (!person) {
      return false;
    }
    const personGroupIds = person.groups.map((g) => g.id);
    if (personGroupIds.length > 0 && personGroupIds.every((id) => hidden.has(id))) {
      return false;
    }
    if (filters.fieldFilter !== "all" && (person.field ?? "") !== filters.fieldFilter) {
      return false;
    }
    return true;
  };

  const visibleIds = new Set(graph.nodes.filter(nodeVisible).map((n) => n.id));
  const edges = graph.edges.filter(
    (e) =>
      visibleIds.has(e.source) &&
      visibleIds.has(e.target) &&
      (filters.relationshipKind === "all" || e.kind === filters.relationshipKind)
  );
  const reachable = new Set<string>();
  for (const e of edges) {
    reachable.add(e.source);
    reachable.add(e.target);
  }
  const nodes = graph.nodes.filter((n) => visibleIds.has(n.id) && (filters.relationshipKind === "all" || reachable.has(n.id)));
  return { nodes, edges };
}
