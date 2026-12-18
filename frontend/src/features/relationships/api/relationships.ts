import { api } from "@/shared/api/client";

export function listRelationships(personId?: string): Promise<any[]> {
  return api.get(personId ? `/relationships?person_id=${encodeURIComponent(personId)}` : "/relationships");
}

export function createRelationship(body: any): Promise<any> {
  return api.post("/relationships", body);
}

export function updateRelationship(id: string, body: any): Promise<any> {
  return api.patch(`/relationships/${id}`, body);
}

export function removeRelationship(id: string): Promise<unknown> {
  return api.del(`/relationships/${id}`);
}
