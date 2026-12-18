import { api } from "@/shared/api/client";

export function listGroups(): Promise<any[]> {
  return api.get("/groups");
}

export function createGroup(body: any): Promise<any> {
  return api.post("/groups", body);
}

export function updateGroup(id: string, body: any): Promise<any> {
  return api.patch(`/groups/${id}`, body);
}

export function removeGroup(id: string): Promise<unknown> {
  return api.del(`/groups/${id}`);
}
