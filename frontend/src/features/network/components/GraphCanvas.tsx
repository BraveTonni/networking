"use client";

import cytoscape, { type Core, type ElementDefinition } from "cytoscape";
import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useRef } from "react";
import { useNetwork } from "@/features/network/model/store";
import { savePositions, resetPositions } from "@/features/network/api/graph";
import { avatarDataUri } from "@/shared/lib/utils";

const NODE_SIZE = 56;

const defaultStyles: any[] = [
  {
    selector: "node",
    style: {
      "background-color": "#1A2130",
      "background-image": "data(image)",
      "background-fit": "cover",
      "background-opacity": "data(hasAvatar)",
      shape: "ellipse",
      width: NODE_SIZE,
      height: NODE_SIZE,
      "border-width": 2,
      "border-color": "data(color)",
      label: "data(label)",
      color: "#C9D2E3",
      "font-size": 10,
      "font-weight": 600,
      "text-valign": "bottom",
      "text-halign": "center",
      "text-margin-y": 10,
      "text-wrap": "wrap",
      "text-max-width": 100,
    },
  },
  {
    selector: "node.dimmed",
    style: { opacity: 0.15 },
  },
  {
    selector: "edge.dimmed",
    style: { opacity: 0.08 },
  },
  {
    selector: "node.highlighted",
    style: { "border-width": 3.5, "border-color": "#A5B4FC" },
  },
  {
    selector: "edge.highlighted",
    style: {
      width: 2.5,
      "line-color": "#7C8CF8",
      label: "data(kind)",
      "font-size": 9,
      color: "#8E99AD",
      "text-background-color": "#0B0E14",
      "text-background-opacity": 1,
      "text-background-padding": 2,
      "text-rotation": "autorotate",
    },
  },
  {
    selector: "node.path-highlight",
    style: { "border-color": "#FBBF24", "border-width": 3.5 },
  },
  {
    selector: "edge.path-edge",
    style: { "line-color": "#FBBF24", width: 2.5 },
  },
  {
    selector: "node.isolated-highlight",
    style: { "border-color": "#F87171", "border-width": 3, "border-style": "dashed" },
  },
  {
    selector: "edge[directed = 'true']",
    style: { "target-arrow-shape": "triangle", "line-color": "#4A5A85" },
  },
];

export interface GraphCanvasProps {
  onCreatePerson: () => void;
  onEditRelationship: (relationshipId: string) => void;
}

export function GraphCanvas({ onCreatePerson, onEditRelationship }: GraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const network = useNetwork();
  const cyRef = useRef<Core | null>(null);
  const latestRef = useRef({ onEditRelationship: (id: string) => {} });
  const networkRef = useRef(network);
  const pendingRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  latestRef.current.onEditRelationship = onEditRelationship;
  networkRef.current = network;

  useEffect(() => {
    const cy = cytoscape({
      container: containerRef.current!,
      elements: [],
      style: defaultStyles,
      layout: { name: "preset" },
      wheelSensitivity: 0.2,
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
      textureOnViewport: false,
    });
    cyRef.current = cy;
    (window as unknown as { __cy?: Core }).__cy = cy;

    cy.on("tap", "node", (event) => {
      networkRef.current.selectPerson(event.target.id());
    });
    cy.on("tap", "edge", (event) => {
      latestRef.current.onEditRelationship(event.target.id());
    });

    const pendingRef = useRef<Map<string, { x: number; y: number }>>(new Map());
    let timerRef: ReturnType<typeof setTimeout> | null = null;

    const flushPositions = () => {
      timerRef = null;
      const positions = [...pendingRef.current.entries()].map(([person_id, p]) => ({ person_id, x: p.x, y: p.y }));
      pendingRef.current.clear();
      if (positions.length) {
        savePositions(positions).catch(() => {});
      }
    };

    cy.on("dragfree", "node", (event) => {
      const node = event.target;
      const pos = node.position();
      pendingRef.current.set(node.id(), { x: pos.x, y: pos.y });
      if (timerRef) {
        clearTimeout(timerRef);
      }
      timerRef = setTimeout(flushPositions, 800);
    });

    return () => {
      if (timerRef) {
        clearTimeout(timerRef);
      }
      cy.destroy();
      cyRef.current = null;
    };
  }, []);

  const { visibleGraph, selectedPersonId, focus, highlightPath, isolatedIds } = network;

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }
    const positions = new Map<string, { x: number; y: number }>(
      cy.nodes().map((n) => [n.id(), n.position() as { x: number; y: number }])
    );
    const elements: ElementDefinition[] = [];
    for (const node of visibleGraph.nodes) {
      const stored = positions.get(node.id);
      elements.push({
        data: {
          id: node.id,
          label: node.label,
          image: node.avatar_url ?? avatarDataUri(node.label),
          hasAvatar: node.avatar_url ? 1 : 0,
          color: node.color,
        },
        position:
          node.x != null && node.y != null
            ? stored ?? { x: node.x as number, y: node.y as number }
            : undefined,
        classes: node.x == null && node.y == null ? "unpositioned" : undefined,
      });
    }
    for (const edge of visibleGraph.edges) {
      elements.push({
        data: {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          kind: edge.kind,
          directed: edge.is_directed ? "true" : "false",
        },
      });
    }
    cy.elements().remove();
    cy.add(elements);

    const unpositioned = cy.nodes(".unpositioned");
    const hasAnyPosition = visibleGraph.nodes.some((n) => n.x != null || n.y != null);
    if (unpositioned.length > 0) {
      if (!hasAnyPosition) {
        cy.layout({ name: "cose", animate: false, padding: 40 }).run();
      } else {
        const centerX = cy.width() / 2;
        const centerY = cy.height() / 2;
        for (const node of unpositioned) {
          node.position({ x: centerX + (Math.random() - 0.5) * 120, y: centerY + (Math.random() - 0.5) * 120 });
        }
      }
    }

    cy.batch(() => {
      cy.elements().removeClass("dimmed highlighted path-highlight path-edge isolated-highlight");

      if (selectedPersonId) {
        const node = cy.getElementById(selectedPersonId);
        if (node.length) {
          const connected = node.closedNeighborhood();
          cy.elements().not(node.union(connected)).addClass("dimmed");
          connected.addClass("highlighted");
          node.addClass("highlighted");
        }
      }

      if (highlightPath) {
        for (const id of highlightPath.personIds) {
          const n = cy.getElementById(id);
          if (n.length) {
            n.removeClass("dimmed").addClass("path-highlight");
          }
        }
        for (const id of highlightPath.edgeIds) {
          const e = cy.getElementById(id);
          if (e.length) {
            e.removeClass("dimmed").addClass("path-edge");
          }
        }
      }

      if (isolatedIds) {
        for (const id of isolatedIds) {
          const n = cy.getElementById(id);
          if (n.length) {
            n.removeClass("dimmed").addClass("isolated-highlight");
          }
        }
      }
    });
  }, [visibleGraph, selectedPersonId, highlightPath, isolatedIds]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy || !focus) {
      return;
    }
    const node = cy.getElementById(focus.id);
    if (node.length) {
      cy.fit(node, 40);
      cy.zoom({ level: Math.max(cy.zoom(), 0.6), renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      node.addClass("highlighted");
      setTimeout(() => node.removeClass("highlighted"), 900);
    }
  }, [focus]);

  const runAutoLayout = useCallback(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }
    const layout = cy.layout({ name: "cose", animate: true, animationDuration: 500, padding: 60 });
    layout.on("layoutstop", () => {
      const positions = cy.nodes().map((n) => ({ person_id: n.id(), x: n.position().x, y: n.position().y }));
      savePositions(positions).catch(() => {});
    });
    layout.run();
  }, []);

  const resetLayout = useCallback(async () => {
    try {
      await resetPositions();
    } catch {
      // ignore
    }
    runAutoLayout();
  }, [runAutoLayout]);

  const zoomIn = useCallback(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }
    cy.zoom({ level: cy.zoom() * 1.25, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  }, []);

  const zoomOut = useCallback(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }
    cy.zoom({ level: cy.zoom() / 1.25, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
  }, []);

  const fit = useCallback(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }
    cy.fit(undefined, 40);
  }, []);

  if (network.loading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-base">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <span className="text-muted">Загрузка сети&#8230;</span>
        </div>
      </div>
    );
  }

  if (network.people.length === 0) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-muted bg-base">
        <span className="material-icons text-4xl opacity-20">hub</span>
        <h2 className="mt-4 text-lg font-medium text-ink">Сеть пуста</h2>
        <p className="text-sm">Создайте первого человека, чтобы построить граф связей.</p>
        <Button onClick={onCreatePerson} variant="primary" className="mt-6">
          Создать человека
        </Button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <Button size="icon" variant="secondary" onClick={zoomIn} title="Приблизить">
          <span className="material-icons">zoom_in</span>
        </Button>
        <Button size="icon" variant="secondary" onClick={zoomOut} title="Отдалить">
          <span className="material-icons">zoom_out</span>
        </Button>
        <Button size="icon" variant="secondary" onClick={fit} title="По центру">
          <span className="material-icons">center_focus_strong</span>
        </Button>
        <Button size="icon" variant="secondary" onClick={runAutoLayout} title="Авто-компоновка">
          <span className="material-icons">view_comfy</span>
        </Button>
        <Button size="icon" variant="secondary" onClick={resetLayout} title="Сброс позиций">
          <span className="material-icons">restart_alt</span>
        </Button>
      </div>
      <div ref={containerRef} className="absolute inset-0 bg-base" />
    </div>
  );
}
