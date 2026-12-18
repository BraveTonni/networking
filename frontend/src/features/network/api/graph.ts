import { api } from "@/shared/api/client";
import type { GraphData } from "@/entities/types";
import type { PathResult } from "@/entities/types";

export function getGraph(): Promise<GraphData> {
  return api.get("/graph");
}

export function savePositions(positions: { person_id: string; x: number; y: number }[]): Promise<unknown> {
  return api.put("/graph/positions", { positions });
}

export function resetPositions(): Promise<unknown> {
  return api.del("/graph/positions");
}

export function findPath(fromId: string, toId: string): Promise<PathResult> {
  return api.get(`/graph/paths?from=${encodeURIComponent(fromId)}&to=${encodeURIComponent(toId)}`);
}

export function getIsolated(): Promise<{
  people: { id: string; display_name: string; avatar_url: string | null }[];
}> {
  return api.get("/graph/isolated");
}
