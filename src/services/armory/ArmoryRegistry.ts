import { ArmoryModule, InvokeResult } from '../../types/armory';
import { createHash } from '../../utils/crypto';
import { PolicyGate } from './PolicyGate';

export class ArmoryRegistry {
  private static instance: ArmoryRegistry;
  private modules = new Map<string, ArmoryModule>();
  readonly gate = new PolicyGate();

  private constructor() {}

  static getInstance(): ArmoryRegistry {
    if (!ArmoryRegistry.instance) {
      ArmoryRegistry.instance = new ArmoryRegistry();
    }
    return ArmoryRegistry.instance;
  }

  registerModule(
    name: string,
    capability: string,
    source: string,
    prompt = '',
    parentId?: string
  ): ArmoryModule {
    if (!capability.startsWith('cap:')) {
      throw new Error(`Invalid capability: ${capability}`);
    }

    const sourceSha256 = createHash(source);
    const id = `mod_${sourceSha256.slice(0, 12)}`;

    if (this.modules.has(id)) {
      throw new Error(`Module already registered: ${id}`);
    }
    if (parentId && !this.modules.has(parentId)) {
      throw new Error(`Unknown lineage parent: ${parentId}`);
    }

    const module: ArmoryModule = {
      id,
      name,
      capability,
      sourceSha256,
      source,
      prompt,
      registeredAt: Date.now(),
      lineage: parentId ? [...this.modules.get(parentId)!.lineage, parentId] : []
    };

    this.modules.set(id, module);
    return module;
  }

  invokeByCapability(capability: string, args: string[] = [], node = 'scarab'): InvokeResult {
    const module = [...this.modules.values()].find(m => m.capability === capability);
    if (!module) {
      return { allowed: false, status: 'DENIED', reason: `No module registered for ${capability}` };
    }
    return this.invoke(module.id, args, node);
  }

  invoke(moduleId: string, args: string[] = [], node = 'scarab'): InvokeResult {
    const module = this.modules.get(moduleId);
    if (!module) {
      return { allowed: false, status: 'DENIED', reason: 'Module not found' };
    }

    const decision = this.gate.authorize(moduleId, module.capability, node);
    if (!decision.allowed) {
      return { allowed: false, status: 'DENIED', reason: decision.reason };
    }

    if (createHash(module.source) !== module.sourceSha256) {
      return {
        allowed: true,
        status: 'INTEGRITY_FAIL',
        reason: 'Source blob failed sha256 verification'
      };
    }

    return { allowed: true, status: 'OK', output: this.run(module, args) };
  }

  lineage(moduleId: string): string[] {
    const module = this.modules.get(moduleId);
    if (!module) {
      throw new Error(`Module not found: ${moduleId}`);
    }
    return [...module.lineage];
  }

  listModules(): ArmoryModule[] {
    return [...this.modules.values()].map(module => ({ ...module }));
  }

  getModuleCount(): number {
    return this.modules.size;
  }

  getCapabilityCount(): number {
    return new Set([...this.modules.values()].map(m => m.capability)).size;
  }

  private run(module: ArmoryModule, args: string[]): string {
    const seed = createHash(`${module.sourceSha256}::${args.join(' ')}`);
    const promptPart = module.prompt ? `${module.prompt} :: ` : '';
    return `[${module.id}] ${promptPart}${seed.slice(0, 16)} (${args.length} args)`;
  }
}
