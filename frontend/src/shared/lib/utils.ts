import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const AVATAR_PALETTE = [
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#F43F5E",
  "#F59E0B",
  "#10B981",
  "#06B6D4",
  "#84CC16",
];

export function avatarDataUri(name: string): string {
  const text = initials(name) || "?";
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const color = AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="48" fill="#161B29"/><text x="48" y="60" font-family="system-ui, Segoe UI, sans-serif" font-size="34" font-weight="700" fill="${color}" text-anchor="middle">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "\u2014";
  }
  return new Date(value).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return "\u2014";
  }
  return new Date(value).toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const RELATIONSHIP_KIND_PRESETS = [
  "Знакомы лично",
  "Друзья",
  "Коллеги",
  "Деловые партнёры",
  "Родственники",
  "Познакомились через другого человека",
  "Совместный проект",
];

export const INTERACTION_KIND_LABELS: Record<string, string> = {
  meeting: "Встреча",
  call: "Звонок",
  chat: "Переписка",
  collaboration: "Совместная работа",
  business_meeting: "Деловая встреча",
  other: "Другое",
};

export const GROUP_COLOR_PRESETS = [
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#F43F5E",
  "#F59E0B",
  "#FBBF24",
  "#10B981",
  "#06B6D4",
  "#3B82F6",
  "#84CC16",
];
