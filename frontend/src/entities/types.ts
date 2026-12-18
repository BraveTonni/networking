export interface Group {
  id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface PersonLite {
  id: string;
  display_name: string;
  avatar_url: string | null;
}

export interface Person {
  id: string;
  first_name: string | null;
  last_name: string | null;
  display_name: string;
  avatar_url: string | null;
  phone: string | null;
  email: string | null;
  telegram: string | null;
  social_links: Record<string, string> | null;
  workplace: string | null;
  position: string | null;
  field: string | null;
  summary: string | null;
  acquaintance_date: string | null;
  acquaintance_source: string | null;
  is_self: boolean;
  groups: Group[];
  created_at: string;
  updated_at: string;
}

export interface PersonDetail extends Person {
  last_interaction: Interaction | null;
  mutual_with_self: PersonLite[];
}

export interface Relationship {
  id: string;
  from_person_id: string;
  to_person_id: string;
  kind: string;
  description: string | null;
  notes: string | null;
  is_directed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Interaction {
  id: string;
  person_id: string;
  kind: string;
  occurred_at: string;
  summary: string;
  notes: string | null;
  created_at: string;
}

export interface GraphNode {
  id: string;
  label: string;
  avatar_url: string | null;
  color: string;
  field: string | null;
  group_ids: string[];
  x: number | null;
  y: number | null;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: string;
  description: string | null;
  is_directed: boolean;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface PathResult {
  found: boolean;
  distance: number;
  people: PersonLite[];
  relationships: Relationship[];
}

export interface DocumentHit {
  person_id: string;
  person_name: string;
  excerpt: string;
}

export interface SearchResults {
  people: Person[];
  groups: Group[];
  documents: DocumentHit[];
}
