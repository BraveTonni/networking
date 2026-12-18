import { api } from "@/shared/api/client";
import type { Person, PersonDetail } from "@/entities/types";

export function listPeople(): Promise<Person[]> {
  return api.get("/people");
}

export function getPerson(id: string): Promise<PersonDetail> {
  return api.get(`/people/${id}`);
}

export function createPerson(body: any): Promise<Person> {
  return api.post("/people", body);
}

export function updatePerson(id: string, body: any): Promise<Person> {
  return api.patch(`/people/${id}`, body);
}

export function removePerson(id: string): Promise<unknown> {
  return api.del(`/people/${id}`);
}

export function uploadAvatar(id: string, formData: FormData): Promise<Person> {
  return api.upload(`/people/${id}/avatar`, formData);
}

export function getDocument(id: string): Promise<{ content: string }> {
  return api.get(`/people/${id}/document`);
}

export function saveDocument(id: string, content: string): Promise<{ content: string }> {
  return api.put(`/people/${id}/document`, { content });
}

export function listInteractions(id: string): Promise<any[]> {
  return api.get(`/people/${id}/interactions`);
}

export function createInteraction(id: string, body: any): Promise<any> {
  return api.post(`/people/${id}/interactions`, body);
}

export function updateInteraction(id: string, body: any): Promise<any> {
  return api.patch(`/interactions/${id}`, body);
}

export function removeInteraction(id: string): Promise<unknown> {
  return api.del(`/interactions/${id}`);
}
