"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { NetworkProvider, useNetwork } from "@/features/network/model/store";
import { TopBar } from "@/features/network/components/TopBar";
import { LeftPanel } from "@/features/network/components/LeftPanel";
import { GraphCanvas } from "@/features/network/components/GraphCanvas";
import { PersonSidebar } from "@/features/people/components/PersonSidebar";
import { PersonFormDialog } from "@/features/people/components/PersonFormDialog";
import { PersonProfileDialog } from "@/features/people/components/PersonProfileDialog";
import { RelationshipDialog } from "@/features/relationships/components/RelationshipDialog";
import { GroupDialog } from "@/features/groups/components/GroupDialog";
import { PathDialog } from "@/features/analysis/components/PathDialog";
import { SettingsDialog } from "@/features/settings/components/SettingsDialog";
import { initAuth } from "@/shared/api/client";

function Shell() {
  const network = useNetwork();
  const [openPersonForm, setOpenPersonForm] = useState(false);
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [openProfile, setOpenProfile] = useState(false);
  const [profilePersonId, setProfilePersonId] = useState<string | null>(null);
  const [openRelationship, setOpenRelationship] = useState(false);
  const [editingRelationshipId, setEditingRelationshipId] = useState<string | null>(null);
  const [relationshipPresetFrom, setRelationshipPresetFrom] = useState<string | null>(null);
  const [openGroup, setOpenGroup] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [openPath, setOpenPath] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);

  useEffect(() => {
    initAuth();
  }, []);

  const handleCreatePerson = useCallback(() => {
    setEditingPersonId(null);
    setOpenPersonForm(true);
  }, []);

  const handleCreateRelationship = useCallback(() => {
    setEditingRelationshipId(null);
    setOpenRelationship(true);
  }, []);

  const handlePersonDeleted = useCallback(() => {
    network.selectPerson(null);
  }, [network]);

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopBar
        onCreatePerson={handleCreatePerson}
        onCreateRelationship={handleCreateRelationship}
        onCreateGroup={() => {
          setEditingGroupId(null);
          setOpenGroup(true);
        }}
        onFindPath={() => {}}
        onOpenSettings={() => {}}
      />
      {network.error && (
        <div className="px-4 py-2 flex items-center gap-2 bg-danger/10 border-b border-danger/20 text-sm text-danger">
          <span className="material-icons text-[14px]">error</span>
          {network.error}
          <Button size="sm" onClick={network.refresh} variant="ghost">
            Повторить
          </Button>
        </div>
      )}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <LeftPanel         onCreateGroup={() => {
          setEditingGroupId(null);
          setOpenGroup(true);
        }}
        onEditGroup={() => {}}
        onFindPath={() => setOpenPath(true)}
        onOpenSettings={() => setOpenSettings(true)}
      />
        <main className="relative min-w-0 flex-1 overflow-hidden">
          <GraphCanvas
            onCreatePerson={handleCreatePerson}
            onEditRelationship={(id) => {
              setEditingRelationshipId(id);
              setOpenRelationship(true);
            }}
          />
        </main>
        {network.selectedPersonId && (
          <PersonSidebar
            personId={network.selectedPersonId}
            onOpenProfile={(id) => {
              setProfilePersonId(id);
              setOpenProfile(true);
            }}
            onEditPerson={(id) => {
              setEditingPersonId(id);
              setOpenPersonForm(true);
            }}
            onAddRelationship={() => {
              setRelationshipPresetFrom(network.selectedPersonId ?? undefined);
              setEditingRelationshipId(null);
              setOpenRelationship(true);
            }}
            onDeleted={handlePersonDeleted}
          />
        )}
      </div>
      <PersonFormDialog open={openPersonForm} personId={editingPersonId ?? undefined} onClose={() => setOpenPersonForm(false)} onSaved={network.refresh} />
      <PersonProfileDialog open={openProfile} personId={profilePersonId ?? ""} onClose={() => setOpenProfile(false)} onSaved={network.refresh} />
      <RelationshipDialog
        open={openRelationship}
        relationshipId={editingRelationshipId ?? undefined}
        presetFromId={relationshipPresetFrom ?? undefined}
        onClose={() => setOpenRelationship(false)}
        onSaved={network.refresh}
      />
      <GroupDialog open={openGroup} groupId={editingGroupId ?? undefined} onClose={() => setOpenGroup(false)} onSaved={network.refresh} />
      <PathDialog open={openPath} onClose={() => setOpenPath(false)} onHighlight={(path) => { network.setHighlightPath(path); setOpenPath(false); }} />
      <SettingsDialog open={openSettings} onClose={() => setOpenSettings(false)} />
    </div>
  );
}

export default function Page() {
  return (
    <NetworkProvider>
      <Shell />
    </NetworkProvider>
  );
}
