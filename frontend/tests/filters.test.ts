import { describe, expect, it } from "vitest";
import { computeVisibleGraph } from "@/features/network/model/filters";
import type { GraphData, GraphEdge, GraphNode, Person } from "@/entities/types";

const people = [
  { id: "p1", display_name: "А", groups: [{ id: "g1", name: "Г1", color: "#111" }], field: "ИТ" },
  { id: "p2", display_name: "Б", groups: [], field: "ИТ" },
  { id: "p3", display_name: "В", groups: [{ id: "g2", name: "Г2", color: "#222" }], field: "Другое" },
] as Person[];

const graph = {
  nodes: people.map((p) => ({ id: p.id, label: p.display_name })) as GraphNode[],
  edges: [
    { id: "e1", source: "p1", target: "p2", kind: "Друзья" },
    { id: "e2", source: "p2", target: "p3", kind: "Коллеги" },
  ] as GraphEdge[],
} as GraphData;

describe("computeVisibleGraph", () => {
  it("скрывает человека, у которого скрыты все группы", () => {
    const out = computeVisibleGraph(people, graph, { hiddenGroupIds: ["g1"], relationshipKind: "all", fieldFilter: "all" });
    expect(out.nodes.map((n) => n.id)).toEqual(["p2", "p3"]);
    expect(out.edges.map((e) => e.id)).toEqual(["e2"]);
  });

  it("оставляет человека без групп видимым", () => {
    const out = computeVisibleGraph(people, graph, { hiddenGroupIds: ["g1"], relationshipKind: "all", fieldFilter: "all" });
    expect(out.nodes.some((n) => n.id === "p2")).toBe(true);
  });

  it("фильтрует связи по типу и выбрасывает узлы без связей", () => {
    const out = computeVisibleGraph(people, graph, { hiddenGroupIds: [], relationshipKind: "Друзья", fieldFilter: "all" });
    expect(out.edges.map((e) => e.id)).toEqual(["e1"]);
    expect(out.nodes.map((n) => n.id)).toEqual(["p1", "p2"]);
  });

  it("фильтрует по сфере деятельности", () => {
    const out = computeVisibleGraph(people, graph, { hiddenGroupIds: [], relationshipKind: "all", fieldFilter: "Другое" });
    expect(out.nodes.map((n) => n.id)).toEqual(["p3"]);
    expect(out.edges).toEqual([]);
  });
});
