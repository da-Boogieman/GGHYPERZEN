import { useState } from 'react';
import { ArmoryRegistry } from '../services/armory/ArmoryRegistry';
import { HandoffManager } from '../services/armory/HandoffManager';
import { QuotaRegistry } from '../services/armory/QuotaRegistry';
import { FocusCore } from '../services/focus/FocusCore';
import type {
  ArmoryModule,
  HandoffCapsule,
  HandoffResult,
  InvokeResult,
  ProviderCeiling
} from '../types/armory';

export function useArmory() {
  const [modules, setModules] = useState<ArmoryModule[]>(() =>
    ArmoryRegistry.getInstance().listModules()
  );
  const [capsules, setCapsules] = useState<HandoffCapsule[]>(() =>
    HandoffManager.getInstance().listCapsules()
  );
  const [ceilings, setCeilings] = useState<ProviderCeiling[]>(() =>
    QuotaRegistry.getInstance().getCeilings()
  );
  const [lastInvoke, setLastInvoke] = useState<InvokeResult | null>(null);
  const [lastHandoff, setLastHandoff] = useState<HandoffResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    setModules(ArmoryRegistry.getInstance().listModules());
    setCapsules(HandoffManager.getInstance().listCapsules());
    setCeilings(QuotaRegistry.getInstance().getCeilings());
  };

  const currentMission = () => {
    const active = FocusCore.getInstance().getState().active;
    return {
      id: active ? active.id : 'ad-hoc',
      workingNotes: [],
      activeFiles: []
    };
  };

  const register = (name: string, capability: string, source: string, prompt = '') => {
    try {
      ArmoryRegistry.getInstance().registerModule(name, capability, source, prompt);
      setLastInvoke(null);
      setError(null);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  const invoke = (capability: string) => {
    try {
      setLastInvoke(ArmoryRegistry.getInstance().invokeByCapability(capability));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invocation failed');
    }
  };

  const reportQuota = (provider: string, utilizationPct: number) => {
    try {
      const result = QuotaRegistry.getInstance().reportUtilization(
        provider,
        utilizationPct,
        currentMission()
      );
      setLastHandoff(result.handoff);
      setError(null);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quota report failed');
    }
  };

  const acceptCapsule = (capsule: HandoffCapsule) => {
    const result = HandoffManager.getInstance().acceptHandoff(capsule, 'nitro');
    setLastHandoff(result);
    refresh();
  };

  return {
    modules,
    capsules,
    ceilings,
    lastInvoke,
    lastHandoff,
    error,
    register,
    invoke,
    reportQuota,
    acceptCapsule
  };
}
