export interface ArmoryModule {
  id: string;
  name: string;
  capability: string;
  sourceSha256: string;
  source: string;
  prompt: string;
  registeredAt: number;
  lineage: string[];
}

export interface GateDecision {
  allowed: boolean;
  reason: string;
}

export interface AuditRecord {
  id: string;
  at: number;
  subject: string;
  capability: string;
  node: string;
  allowed: boolean;
  reason: string;
}

export interface InvokeResult {
  allowed: boolean;
  status: 'OK' | 'DENIED' | 'INTEGRITY_FAIL';
  reason?: string;
  output?: string;
}

export interface ProviderCeiling {
  provider: string;
  version: number;
  updatedAt: number;
  limits: Record<string, number>;
}

export interface QuotaStatus {
  provider: string;
  utilizationPct: number;
  ceilingVersion: number;
  updatedAt: number;
}

export interface HandoffMission {
  id: string;
  workingNotes: string[];
  activeFiles: string[];
}

export interface HandoffCapsule {
  id: string;
  missionId: string;
  fromPool: string;
  triggeredAt: number;
  utilizationPct: number;
  workingNotes: string[];
  activeFiles: string[];
  stateSha256: string;
  signature: string;
  accepted: boolean;
}

export interface HandoffResult {
  triggered: boolean;
  deduplicated: boolean;
  capsule: HandoffCapsule | null;
  reason?: string;
}
