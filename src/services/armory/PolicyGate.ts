import { AuditRecord, GateDecision } from '../../types/armory';

export const KNOWN_CAPABILITIES = [
  'cap:telemetry.read',
  'cap:git.sync',
  'cap:armory.invoke',
  'cap:armory.forge',
  'cap:wasm.run',
  'cap:gpu.infer',
  'cap:handoff.accept'
];

const NODE_ONLY_CAPABILITIES: Record<string, string[]> = {
  'cap:gpu.infer': ['nitro'],
  'cap:armory.forge': ['nitro'],
  'cap:wasm.run': ['nitro'],
  'cap:handoff.accept': ['nitro']
};

export class PolicyGate {
  private audits: AuditRecord[] = [];
  private nextAuditId = 1;

  authorize(subject: string, capability: string, node: string): GateDecision {
    const decision = this.decide(capability, node);

    this.audits.push({
      id: `audit_${this.nextAuditId++}`,
      at: Date.now(),
      subject,
      capability,
      node,
      allowed: decision.allowed,
      reason: decision.reason
    });

    return decision;
  }

  getAudits(): AuditRecord[] {
    return [...this.audits];
  }

  getDeniedCount(): number {
    return this.audits.filter(audit => !audit.allowed).length;
  }

  private decide(capability: string, node: string): GateDecision {
    if (!capability.startsWith('cap:')) {
      return { allowed: false, reason: `Unknown capability format: ${capability}` };
    }

    const restrictedTo = NODE_ONLY_CAPABILITIES[capability];
    if (restrictedTo && !restrictedTo.includes(node)) {
      return {
        allowed: false,
        reason: `${capability} is restricted to ${restrictedTo.join('/')} nodes`
      };
    }

    return { allowed: true, reason: 'granted' };
  }
}
