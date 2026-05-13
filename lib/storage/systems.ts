export type AISystem = {
  id: string;
  name: string;
  purpose: string;
  department: string;
  data_types: string;
  deployment_context: string;
  vendor: string;
  is_third_party: boolean;
  created_at?: string;
  updated_at?: string;
};

export type AISystemDraft = Omit<AISystem, "id" | "created_at" | "updated_at">;

export const SYSTEMS_KEY = "auditai_systems";

function readSystems(): AISystem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SYSTEMS_KEY);
    return raw ? (JSON.parse(raw) as AISystem[]) : [];
  } catch {
    return [];
  }
}

function writeSystems(systems: AISystem[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SYSTEMS_KEY, JSON.stringify(systems));
}

export function listSystems() {
  return readSystems();
}

export function getSystem(id: string) {
  return readSystems().find((system) => system.id === id) ?? null;
}

export function upsertSystem(system: AISystem) {
  const systems = readSystems();
  const index = systems.findIndex((item) => item.id === system.id);

  if (index >= 0) {
    systems[index] = system;
  } else {
    systems.push(system);
  }

  writeSystems(systems);
  return system;
}

export function buildSystem(draft: AISystemDraft) {
  const now = new Date().toISOString();

  return {
    ...draft,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  } satisfies AISystem;
}

export function saveSystemDraft(draft: AISystemDraft) {
  return upsertSystem(buildSystem(draft));
}
