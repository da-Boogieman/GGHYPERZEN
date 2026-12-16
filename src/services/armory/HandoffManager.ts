import { HandoffCapsule, HandoffMission, HandoffResult } from '../../types/armory';
import { createHash, createHmac, generateRandomBytes } from '../../utils/crypto';

export const HANDOFF_THRESHOLD = 85;

export class HandoffManager {
  private static instance: HandoffManager;
  private capsules = new Map<string, HandoffCapsule>();
  private key: string | null = null;

  private constructor() {}

  static getInstance(): HandoffManager {
    if (!HandoffManager.instance) {
      HandoffManager.instance = new HandoffManager();
    }
    return HandoffManager.instance;
  }

  onQuotaUpdate(
    poolId: string,
    utilizationPct: number,
    mission: HandoffMission
  ): HandoffResult {
    if (utilizationPct < HANDOFF_THRESHOLD) {
      return {
        triggered: false,
        deduplicated: false,
        capsule: null,
        reason: `${utilizationPct}% is below the ${HANDOFF_THRESHOLD}% handoff threshold`
      };
    }

    const open = [...this.capsules.values()].find(
      capsule => !capsule.accepted && capsule.missionId === mission.id && capsule.fromPool === poolId
    );
    if (open) {
      return {
        triggered: true,
        deduplicated: true,
        capsule: open,
        reason: 'Returning the existing open capsule'
      };
    }

    const capsule: HandoffCapsule = {
      id: `cap_${generateRandomBytes(8)}`,
      missionId: mission.id,
      fromPool: poolId,
      triggeredAt: Date.now(),
      utilizationPct,
      workingNotes: [...mission.workingNotes],
      activeFiles: [...mission.activeFiles],
      stateSha256: createHash(JSON.stringify({ mission, poolId, utilizationPct })),
      signature: '',
      accepted: false
    };

    capsule.signature = this.sign(capsule);
    this.capsules.set(capsule.id, capsule);

    return { triggered: true, deduplicated: false, capsule };
  }

  acceptHandoff(capsule: HandoffCapsule, node: string): HandoffResult {
    if (node !== 'nitro') {
      return {
        triggered: false,
        deduplicated: false,
        capsule: null,
        reason: 'cap:handoff.accept is nitro-only'
      };
    }

    if (this.sign(capsule) !== capsule.signature) {
      return {
        triggered: false,
        deduplicated: false,
        capsule: null,
        reason: 'HMAC verification failed'
      };
    }

    const stored = this.capsules.get(capsule.id);
    if (stored) {
      stored.accepted = true;
    }

    return { triggered: true, deduplicated: false, capsule: { ...capsule, accepted: true } };
  }

  listCapsules(): HandoffCapsule[] {
    return [...this.capsules.values()].map(capsule => ({ ...capsule }));
  }

  getOpenCapsuleCount(): number {
    return [...this.capsules.values()].filter(capsule => !capsule.accepted).length;
  }

  private sign(capsule: HandoffCapsule): string {
    if (!this.key) {
      this.key = generateRandomBytes(32);
    }
    const payload = `${capsule.id}|${capsule.missionId}|${capsule.fromPool}|${capsule.stateSha256}`;
    return createHmac(payload, this.key);
  }
}
