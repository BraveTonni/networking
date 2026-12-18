"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/shared/api/client";
import { useNetwork } from "@/features/network/model/store";
import { formatDate } from "@/shared/lib/utils";
import { initials } from "@/shared/lib/utils";
import { INTERACTION_KIND_LABELS } from "@/shared/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { PersonDetail } from "@/entities/types";

interface PersonSidebarProps {
  personId: string;
  onOpenProfile: (id: string) => void;
  onEditPerson: (id: string) => void;
  onAddRelationship: () => void;
  onDeleted: () => void;
}

export function PersonSidebar({ personId, onOpenProfile, onEditPerson, onAddRelationship, onDeleted }: PersonSidebarProps) {
  const network = useNetwork();
  const [detail, setDetail] = useState<PersonDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get<PersonDetail>(`/people/${personId}`)
      .then(setDetail)
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [personId, network.refresh]);

  const selfPerson = network.people.find((p) => p.is_self);
  const selfRelation = detail
    ? network.relationships.find(
        (r) =>
          (r.from_person_id === selfPerson?.id && r.to_person_id === personId) ||
          (r.to_person_id === selfPerson?.id && r.from_person_id === personId)
      )
    : null;

  const handleDelete = async () => {
    if (!window.confirm(`Удалить "${detail?.display_name}"? Документ, связи и история взаимодействий будут удалены без восстановления.`)) {
      return;
    }
    try {
      await api.del(`/people/${personId}`);
      network.refresh();
      onDeleted();
    } catch {
      alert("Не удалось удалить человека");
    }
  };

  if (loading || !detail) {
    return (
      <aside className="w-80 border-l border-line bg-panel flex flex-col overflow-y-auto p-4">
        <span className="text-muted text-xs">Загрузка&#8230;</span>
      </aside>
    );
  }

  return (
    <aside className="w-80 border-l border-line bg-panel flex flex-col overflow-y-auto p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="shrink-0 rounded-full overflow-hidden" style={{ width: 56, height: 56 }}>
          {detail.avatar_url ? (
            <img src={detail.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: "#1A2130" }}>
              <span className="text-[20px] font-bold text-white">{initials(detail.display_name)}</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-base font-semibold text-ink truncate">{detail.display_name}</div>
          {detail.first_name || detail.last_name ? (
            <div className="text-[11px] text-muted">{[detail.first_name, detail.last_name].filter(Boolean).join(" ")}</div>
          ) : null}
          {detail.is_self && <Badge className="mt-1">Это вы</Badge>}
        </div>
      </div>

      {detail.summary ? (
        <div className="mb-4">
          <div className="text-[10px] font-semibold text-muted mb-1">Описание</div>
          <div className="text-sm text-muted line-clamp-3">{detail.summary}</div>
        </div>
      ) : null}

      <div className="space-y-3">
        <div>
          <div className="text-[10px] font-semibold text-muted mb-2">Контакты</div>
          <div className="space-y-1.5">
            {detail.phone && <ContactRow icon="phone" label="Телефон" value={detail.phone} />}
            {detail.email && <ContactRow icon="email" label="Email" value={detail.email} />}
            {detail.telegram && <ContactRow icon="send" label="Telegram" value={detail.telegram} />}
            {detail.workplace && <ContactRow icon="work" label="Место работы" value={detail.workplace} />}
            {detail.position && <ContactRow icon="badge" label="Должность" value={detail.position} />}
            {detail.field && <ContactRow icon="insights" label="Сфера деятельности" value={detail.field} />}
        {detail.acquaintance_date && (
          <ContactRow
            icon="event"
            label="Знакомство"
            value={formatDate(detail.acquaintance_date)}
            sub={detail.acquaintance_source ?? undefined}
          />
        )}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-semibold text-muted mb-2">Группы</div>
          <div className="flex flex-wrap gap-1.5">
            {detail.groups.map((group) => (
              <span key={group.id} className="rounded-md border border-line px-2 py-0.5 text-[10px] text-muted" style={{ backgroundColor: group.color + "1a", borderColor: group.color }}>
                {group.name}
              </span>
            ))}
            {detail.groups.length === 0 && <span className="text-[10px] text-muted">Нет групп</span>}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-semibold text-muted mb-2">Отношения с вами</div>
          <div className="text-sm text-muted">{selfRelation ? selfRelation.kind : "\u2014"}</div>
        </div>

        {detail.mutual_with_self.length > 0 && (
          <div>
            <div className="text-[10px] font-semibold text-muted mb-2">Общие знакомые</div>
            <div className="flex flex-wrap gap-1.5">
              {detail.mutual_with_self.map((person) => (
                <button
                  key={person.id}
                  onClick={() => network.selectPerson(person.id)}
                  className="rounded-md border border-line px-2 py-0.5 text-[10px] text-muted hover:bg-raised"
                >
                  {person.display_name}
                </button>
              ))}
            </div>
          </div>
        )}

        {detail.last_interaction && (
          <div>
            <div className="text-[10px] font-semibold text-muted mb-2">Последнее взаимодействие</div>
            <div className="text-sm text-muted">
              {INTERACTION_KIND_LABELS[detail.last_interaction.kind] ?? detail.last_interaction.kind} · {formatDate(detail.last_interaction.occurred_at)}
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 space-y-1.5">
          <Button onClick={() => onOpenProfile(personId)} variant="primary" className="w-full">
            Посмотреть подробнее
          </Button>
          <Button onClick={() => onEditPerson(personId)} variant="outline" className="w-full">
            Редактировать
          </Button>
          <Button onClick={onAddRelationship} variant="outline" className="w-full">
            Добавить связь
          </Button>
          <Button onClick={handleDelete} variant="danger" className="w-full">
            Удалить
          </Button>
        </div>
      </div>
    </aside>
  );
}

function ContactRow({ icon, label, value, sub }: { icon: string; label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="shrink-0 material-icons text-[14px] text-muted">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-muted text-[10px] uppercase tracking-wider">{label}</div>
        <div className="text-ink truncate">{value}</div>
        {sub ? <div className="text-[10px] text-muted truncate">{sub}</div> : null}
      </div>
    </div>
  );
}
