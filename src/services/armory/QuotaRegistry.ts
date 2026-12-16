import { HandoffMission, HandoffResult, ProviderCeiling, QuotaStatus } from '../../types/armory';
import { HandoffManager } from './HandoffManager';

const DEFAULT_CEILINGS: Record<string, Record<string, number>> = {
  oracle: { ocpus: 2, ramGb: 12, objectStorageGb: 20 },
  qdrant: { ramGb: 1, diskGb: 4, suspendAfterDays: 7, deleteAfterDays: 28 },
  kaggle: { sessionHours: 9, weeklyGpuHours: 30 },
  modal: { monthlyCreditUsd: 30, gpuConcurrency: 10, containers: 100, crons: 5 },
  upstash: { storageMb: 250, monthlyCommands: 500000 }
};

export class QuotaRegistry {
  private static instance: QuotaRegistry;
  private ceilings = new Map<string, ProviderCeiling>();
  private status = new Map<string, QuotaStatus>();

  private constructor() {
    for (const [provider, limits] of Object.entries(DEFAULT_CEILINGS)) {
      this.ceilings.set(provider, {
        provider,
        version: 1,
        updatedAt: Date.now(),
        limits: { ...limits }
      });
    }
  }

  static getInstance(): QuotaRegistry {
    if (!QuotaRegistry.instance) {
      QuotaRegistry.instance = new QuotaRegistry();
    }
    return QuotaRegistry.instance;
  }

  updateCeiling(provider: string, limits: Record<string, number>): ProviderCeiling {
    const existing = this.ceilings.get(provider);
    const ceiling: ProviderCeiling = {
      provider,
      version: (existing?.version ?? 0) + 1,
      updatedAt: Date.now(),
      limits: { ...(existing?.limits ?? {}), ...limits }
    };
    this.ceilings.set(provider, ceiling);
    return ceiling;
  }

  getCeilings(): ProviderCeiling[] {
    return [...this.ceilings.values()].map(ceiling => ({
      ...ceiling,
      limits: { ...ceiling.limits }
    }));
  }

  reportUtilization(
    provider: string,
    utilizationPct: number,
    mission: HandoffMission
  ): { status: QuotaStatus; handoff: HandoffResult } {
    const ceiling = this.ceilings.get(provider);
    if (!ceiling) {
      throw new Error(`Unknown provider: ${provider}`);
    }

    const status: QuotaStatus = {
      provider,
      utilizationPct,
      ceilingVersion: ceiling.version,
      updatedAt: Date.now()
    };
    this.status.set(provider, status);

    const handoff = HandoffManager.getInstance().onQuotaUpdate(provider, utilizationPct, mission);
    return { status, handoff };
  }

  getStatus(): QuotaStatus[] {
    return [...this.status.values()].map(status => ({ ...status }));
  }

  getMaxUtilizationPct(): number {
    return this.status.size === 0
      ? 0
      : Math.max(...[...this.status.values()].map(status => status.utilizationPct));
  }
}
