export type AISystem = {
  id: string;
  name: string;
  purpose: string;
  owner: string;
  frameworkScope: string[];
  createdAt: string;
  updatedAt: string;
};

const SYSTEMS_KEY = "auditai.systems";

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
